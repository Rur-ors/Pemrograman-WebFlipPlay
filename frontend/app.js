import { apiFetch, session, toLogin } from './api.js';
const $ = id => document.getElementById(id);
const page = document.body.dataset.page;
const notice = $('notice');
let busy = false;
let editing = null;
let previewUrl = null;
function clearPreview() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  if ($('cover-preview')) {
    $('cover-preview').hidden = true;
    $('preview-image').removeAttribute('src');
  }
}
function showPreview(file) {
  clearPreview();
  if (!file || !file.type.startsWith('image/')) return;
  previewUrl = URL.createObjectURL(file);
  $('preview-image').src = previewUrl;
  $('cover-preview').hidden = false;
}

function message(text, kind = '') {
  notice.textContent = text;
  notice.className = 'notice ' + kind;
  notice.hidden = !text;
}
function showError(error, form) {
  message(error.message, 'error');
  if (form && error.status === 422) {
    for (const [field, errors] of Object.entries(error.errors)) {
      const output = form.querySelector('[data-error="' + CSS.escape(field) + '"]');
      if (output) output.textContent = errors.join(' ');
      form.elements.namedItem(field)?.setAttribute('aria-invalid', 'true');
    }
  }
}
function clearErrors(form) {
  form.querySelectorAll('[data-error]').forEach(el => el.textContent = '');
  form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
}
function setBusy(value) {
  busy = value;
  document.querySelectorAll('main button, #logout').forEach(btn => btn.disabled = value);
  document.querySelectorAll('main form input, main form select, main form textarea').forEach(el => el.disabled = value);
}
async function task(text, action, form) {
  if (busy) return;
  setBusy(true);
  message(text, 'loading');
  try { await action(); } catch (error) { showError(error, form); }
  finally { setBusy(false); }
}
function nav() {
  const loggedIn = Boolean(session.token);
  $('creator-link').hidden = !(loggedIn && session.role === 'creator');
  $('account-name').hidden = !loggedIn;
  $('account-name').textContent = loggedIn ? (session.name || 'Pengguna') + ' · ' + session.role : '';
  $('logout').hidden = !loggedIn;
  $('login-link').hidden = loggedIn;
  $('register-link').hidden = loggedIn;
  document.querySelector('[data-nav="' + page + '"]')?.setAttribute('aria-current', 'page');
}
$('logout').addEventListener('click', () => task('Sedang logout...', async () => {
  let notice = 'Berhasil logout.';
  try {
    await apiFetch('/auth/logout', { method: 'POST', protectedRoute: true });
  } catch (error) {
    notice = error.status === 401 ? 'Sesi berakhir. Silakan login kembali.' :
      'Sesi lokal dihapus. Logout server gagal; token lama mungkin masih berlaku sampai kedaluwarsa.';
  } finally {
    session.clear();
    toLogin(notice);
  }
}));

function element(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
}
function safeImageUrl(value) {
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) ? url.href : null; }
  catch { return null; }
}
function placeholder() { return element('div', 'cover', 'Belum ada cover'); }
function card(item) {
  const article = element('article', 'media-card');
  const url = item.thumbnail_url && safeImageUrl(item.thumbnail_url);
  if (url) {
    const img = element('img', 'cover');
    img.src = url; img.alt = 'Cover ' + item.title;
    img.addEventListener('error', () => img.replaceWith(placeholder()), { once: true });
    article.append(img);
  } else article.append(placeholder());
  const body = element('div', 'card-body');
  body.append(element('p', 'meta', [item.type, item.genre, item.release_year].filter(Boolean).join(' · ')));
  body.append(element('h3', '', item.title));
  if (item.description) body.append(element('p', 'description', item.description));
  if (url) {
    const link = element('a', '', 'Buka cover');
    link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    body.append(link);
  }
  if (page === 'creator') {
    const actions = element('div', 'actions');
    const edit = element('button', 'secondary', 'Edit');
    const remove = element('button', 'danger', 'Hapus');
    edit.disabled = busy; remove.disabled = busy;
    edit.addEventListener('click', () => editMedia(item));
    remove.addEventListener('click', () => deleteMedia(item));
    actions.append(edit, remove); body.append(actions);
  }
  article.append(body);
  return article;
}
function render(items) {
  $('list').replaceChildren();
  if ($('count')) $('count').textContent = '(' + items.length + ')';
  if (!items.length) $('list').append(element('div', 'empty', 'Belum ada konten yang ditemukan.'));
  else items.forEach(item => $('list').append(card(item)));
}
async function loadMedia(query = '') {
  const creator = page === 'creator';
  const data = await apiFetch((creator ? '/creator/media' : '/media') + query, { protectedRoute: creator });
  render(data.data);
}
function editMedia(item) {
  if (busy) return;
  const form = $('media-form');
  clearErrors(form); form.reset(); clearPreview();
  editing = item.id;
  for (const key of ['title', 'type', 'genre', 'description', 'release_year']) form.elements[key].value = item[key] ?? '';
  $('form-title').textContent = 'Edit konten';
  $('save').textContent = 'Simpan perubahan';
  $('cancel').hidden = false;
  form.elements.title.focus();
}
function resetEditor() {
  editing = null;
  const form = $('media-form');
  form.reset(); clearErrors(form); clearPreview();
  $('form-title').textContent = 'Tambah konten';
  $('save').textContent = 'Tambah konten';
  $('cancel').hidden = true;
}
async function reloadAfterWrite(success) {
  try { await loadMedia(); message(success); }
  catch (error) { message(success + ' Namun daftar gagal dimuat ulang: ' + error.message, 'error'); }
}
function deleteMedia(item) {
  if (busy || !confirm('Hapus konten "' + item.title + '"?')) return;
  task('Menghapus konten...', async () => {
    await apiFetch('/creator/media/' + item.id, { method: 'DELETE', protectedRoute: true });
    if (editing === item.id) resetEditor();
    await reloadAfterWrite('Konten berhasil dihapus.');
  });
}
function setupCatalog() {
  let initialNotice = flash;
  const filter = $('filter');
  const refresh = () => {
    const query = new URLSearchParams(new FormData(filter));
    for (const [key, value] of [...query]) if (!value) query.delete(key);
    task('Memuat katalog...', async () => {
      await loadMedia(query.size ? '?' + query : '');
      message(initialNotice || '');
      initialNotice = null;
    });
  };
  filter.addEventListener('submit', e => { e.preventDefault(); refresh(); });
  $('refresh').addEventListener('click', refresh);
  refresh();
}
function setupAuth() {
  const form = $('auth-form');
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (busy) return;
    clearErrors(form);
    // Ambil data sebelum input dinonaktifkan.
    const body = JSON.stringify(Object.fromEntries(new FormData(form)));
    task(page === 'login' ? 'Sedang login...' : 'Mendaftarkan akun...', async () => {
      const result = await apiFetch('/auth/' + page, { method: 'POST', body });
      if (page === 'register') {
        toLogin('Registrasi berhasil. Silakan login dengan akun baru.');
      } else {
        session.save(result);
        sessionStorage.setItem('notice', 'Login berhasil. Selamat datang, ' + result.user.name + '!');
        location.replace('index.html');
      }
    }, form);
  });
}
async function setupCreator() {
  if (!session.token) {
    session.clear(); toLogin('Silakan login sebagai creator untuk mengakses Creator Studio.'); return;
  }
  if (session.role !== 'creator') {
    toLogin('Akses ditolak (403). Login dengan akun creator untuk membuka Creator Studio.'); return;
  }
  await task('Memeriksa akses Creator Studio...', async () => {
    const data = await apiFetch('/auth/me', { protectedRoute: true });
    session.saveUser(data.user); nav();
    if (data.user.role !== 'creator') {
      toLogin('Akses ditolak (403). Akun creator diperlukan.'); return;
    }
    $('studio').hidden = false;
    await loadMedia(); message('');
  });
  const form = $('media-form');
  $('thumbnail').addEventListener('change', () => showPreview($('thumbnail').files[0]));
  $('cancel').addEventListener('click', resetEditor);
  $('refresh').addEventListener('click', () => task('Memuat konten...', async () => { await loadMedia(); message(''); }));
  form.addEventListener('submit', e => {
    e.preventDefault(); if (busy) return;
    clearErrors(form);
    const body = new FormData(form);
    if (!body.get('thumbnail')?.size) body.delete('thumbnail');
    const id = editing;
    if (id !== null) body.append('_method', 'PATCH');
    task(id === null ? 'Menambah konten...' : 'Menyimpan perubahan...', async () => {
      await apiFetch('/creator/media' + (id === null ? '' : '/' + id), {
        method: 'POST', body, protectedRoute: true
      });
      resetEditor();
      await reloadAfterWrite(id === null ? 'Konten berhasil ditambahkan. Lihat hasilnya di Katalog.' : 'Konten berhasil diperbarui.');
    }, form);
  });
}
nav();
const flash = sessionStorage.getItem('notice');
if (flash) { sessionStorage.removeItem('notice'); message(flash, /ditolak|berakhir|tidak valid|Silakan login sebagai|Logout server gagal/.test(flash) ? 'error' : ''); }
// Katalog publik tetap dapat dimuat setelah logout. Role diperiksa lagi oleh backend pada halaman creator.
if (page === 'catalog') {
  setupCatalog();
} else if (page === 'creator') {
  setupCreator();
} else setupAuth();
