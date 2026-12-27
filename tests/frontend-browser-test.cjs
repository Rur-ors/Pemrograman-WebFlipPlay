// Uji interaksi browser dengan respons API simulasi sesuai kontrak Laravel.
// Jalankan: node tests/frontend-browser-test.cjs (memerlukan playwright dan Chromium).
const { chromium } = require('playwright');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.join(__dirname, '../frontend');
const server = http.createServer((req, res) => {
 const file = path.join(root, req.url === '/' ? 'index.html' : req.url.slice(1));
 try { res.setHeader('Content-Type', {'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(file)]); res.end(fs.readFileSync(file)); }
 catch { res.writeHead(404).end(); }
});
(async () => {
 await new Promise(resolve => server.listen(5173, '127.0.0.1', resolve));
 const browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}), args:['--no-sandbox'] });
 const page = await browser.newPage();
 const errors = []; page.on('pageerror', e => errors.push(e.message));
 const base = 'http://127.0.0.1:5173/';
 let items = [{ id:1,title:'Langit Senja',type:'movie',genre:'Drama',release_year:2025,thumbnail_url:null }];
 let registered = null, requests = [], force403 = false;
 const tokens = new Map();
 const imageUrl = 'http://127.0.0.1:8000/storage/thumbnails/test.png';
 await page.route('http://127.0.0.1:8000/**', async route => {
  const req = route.request(), u = new URL(req.url()), ep = u.pathname.replace('/api',''), method = req.method();
  const headers = req.headers(), token = (headers.authorization || '').replace('Bearer ','');
  if (method === 'OPTIONS') return route.fulfill({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,PATCH,DELETE,OPTIONS','access-control-allow-headers':'*'}});
  requests.push({ep,method,token,body:req.postData()});
  const send = (status, data) => route.fulfill({status,json:data,headers:{'access-control-allow-origin':'*'}});
  if (ep.startsWith('/storage')) return route.fulfill({status:200,contentType:'image/png',body:fs.readFileSync(path.join(__dirname,'../postman/samples/thumbnail.png'))});
  if (ep==='/auth/register') {
   registered = JSON.parse(req.postData()); return send(201,{user:{name:registered.name,role:'user'}});
  }
  if (ep==='/auth/login') {
   const {email,password}=JSON.parse(req.postData());
   if (password==='wrong') return send(401,{message:'Invalid email or password'});
   const role=email.startsWith('creator')?'creator':'user', t='jwt-'+role+'-'+Date.now();
   tokens.set(t,{role,name:role==='creator'?'FlipPlay Creator':'Demo Baru'});
   return send(200,{token:t,user:tokens.get(t)});
  }
  if (ep==='/media') {
   await new Promise(r=>setTimeout(r,250)); return send(200,{data:items});
  }
  if (!tokens.has(token)) return send(401,{message:'Unauthenticated.'});
  if (ep==='/auth/me') return send(200,{user:tokens.get(token)});
  if (ep==='/auth/logout') {tokens.delete(token);return send(200,{message:'Logout'});}
  if (ep.startsWith('/creator') && (force403 || tokens.get(token).role!=='creator')) return send(403,{message:'Forbidden'});
  if(ep==='/creator/media' && method==='GET') return send(200,{data:items});
  if(ep==='/creator/media' && method==='POST') {
   assert.match(headers['content-type'],/multipart\/form-data; boundary=/);
   const body=req.postData(); const get=name=>body.match(new RegExp('name="'+name+'"\\r\\n\\r\\n([^\\r]*)'))?.[1];
   if(!get('title') || !get('type') || !get('genre')) return send(422,{message:'Validation failed',errors:{title:['The title field is required.'],type:['The type field is required.'],genre:['The genre field is required.']}});
   assert.match(body,/filename="thumbnail.png"/);
   items.push({id:2,title:get('title'),type:get('type'),genre:get('genre'),thumbnail_url:imageUrl});
   return send(201,{data:items.at(-1)});
  }
  if(ep==='/creator/media/2' && method==='POST') {
   assert.match(req.postData(),/name="_method"\r\n\r\nPATCH/);items[1].title='Judul Diperbarui';return send(200,{data:items[1]});
  }
  if(ep==='/creator/media/2' && method==='DELETE') {items=items.filter(x=>x.id!==2);return send(200,{message:'Deleted'});}
  return send(404,{message:'Not found'});
 });
 const waitText = text => page.getByText(text,{exact:false}).first().waitFor({state:'visible'});
 const login = async email => {
  await page.locator('#email').fill(email);await page.locator('#password').fill('Example123!');
  await page.locator('form button[type=submit]').click();await page.waitForURL('**/index.html');await waitText('Langit Senja');
 };
 try {
  await page.goto(base+'register.html');
  await page.locator('#name').fill('Demo Baru'); await page.locator('#email').fill('baru@example.com');
  await page.locator('#password').fill('Example123!');await page.locator('#password_confirmation').fill('Example123!');
  await page.locator('form button').click();await page.waitForURL('**/login.html'); assert.equal(registered.email,'baru@example.com');
  await page.locator('#email').fill('baru@example.com');await page.locator('#password').fill('wrong');
  await page.locator('form button').click(); await waitText('Invalid email or password');
  await login('baru@example.com');
  assert.equal(await page.evaluate(()=>localStorage.getItem('userRole')),'user');
  assert.equal(await page.locator('#creator-link').isVisible(),false);
  await page.goto(base+'creator.html');await page.waitForURL('**/login.html');await waitText('Akses ditolak');
  await page.locator('#logout').click();await waitText('Berhasil logout');
  await login('creator@flipplay.test');assert.equal(await page.locator('#creator-link').isVisible(),true);
  await page.locator('#creator-link').click();await waitText('Langit Senja');
  await page.locator('#save').click();await waitText('The title field is required.');
  assert.equal(await page.locator('#err-genre').textContent(),'The genre field is required.');
  await page.locator('#title').fill('Konten Demo Baru');await page.locator('#type').selectOption('anime');await page.locator('#genre').fill('Fantasy');
  await page.locator('#thumbnail').setInputFiles(path.join(__dirname,'../postman/samples/thumbnail.png'));
  await page.locator('#save').click();await waitText('Konten berhasil ditambahkan');await waitText('Konten Demo Baru');
  await page.locator('a[href="index.html"]').first().click(); await waitText('Konten Demo Baru');
  await page.locator('img[alt="Cover Konten Demo Baru"]').waitFor();
  assert.equal(await page.locator('img[alt="Cover Konten Demo Baru"]').getAttribute('src'),imageUrl);
  await page.locator('#creator-link').click();await waitText('Konten Demo Baru');
  await page.locator('article').filter({hasText:'Konten Demo Baru'}).getByRole('button',{name:'Edit'}).click();
  await page.locator('#title').fill('Judul Diperbarui');await page.locator('#save').click();await waitText('Judul Diperbarui');
  const before=requests.length;
  page.once('dialog',d=>d.dismiss());await page.locator('article').filter({hasText:'Judul Diperbarui'}).getByRole('button',{name:'Hapus'}).click();assert.equal(requests.length,before);
  page.once('dialog',d=>d.accept());await page.locator('article').filter({hasText:'Judul Diperbarui'}).getByRole('button',{name:'Hapus'}).click();await waitText('Konten berhasil dihapus');
  force403=true;await page.locator('#refresh').click();await waitText('Akses ditolak (403)');force403=false;
  await page.evaluate(()=>localStorage.removeItem('token'));await page.locator('#refresh').click();await page.waitForURL('**/login.html');await waitText('Sesi berakhir');
  await login('creator@flipplay.test');
  const lastToken=await page.evaluate(()=>localStorage.getItem('token'));
  await page.locator('#logout').click();await page.waitForURL('**/login.html');await waitText('Berhasil logout');
  assert.equal(await page.evaluate(()=>localStorage.getItem('token')),null);assert.equal(tokens.has(lastToken),false);
  await page.goto(base+'creator.html');await page.waitForURL('**/login.html');await waitText('Silakan login sebagai creator');
  assert.deepEqual(errors,[]);
  console.log('PASS: register, login gagal/berhasil, JWT role, guard user/guest, 422 per field, FormData/thumbnail, katalog, edit, konfirmasi hapus, 403, 401 token dihapus, logout, tanpa pageerror (API simulasi).');
 } finally { await browser.close();server.close(); }
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
