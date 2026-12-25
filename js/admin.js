const REPO_API = 'https://api.github.com/repos/Howard-Han/concentration_game';
const $ = id => document.getElementById(id);

let token = sessionStorage.getItem('gh-token') || '';
let existingLevels = [];

function api(path, options = {}) {
  return fetch(REPO_API + path, {
    ...options,
    cache: 'no-store',
    headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' },
  });
}

// GitHub Contents API 以 base64 傳輸；中文與 emoji 需先轉成 UTF-8 位元組
function utf8ToBase64(str) {
  let bin = '';
  for (const b of new TextEncoder().encode(str)) bin += String.fromCharCode(b);
  return btoa(bin);
}
function base64ToUtf8(b64) {
  return new TextDecoder().decode(Uint8Array.from(atob(b64), c => c.charCodeAt(0)));
}
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ---- 登入 ----
async function login() {
  $('login-msg').textContent = '驗證中…';
  const res = await api('');
  const repo = res.ok ? await res.json() : null;
  if (!repo || !repo.permissions || !repo.permissions.push) {
    sessionStorage.removeItem('gh-token');
    $('login-msg').textContent = 'Token 無效或沒有此 repo 的寫入權限。';
    return;
  }
  sessionStorage.setItem('gh-token', token);
  existingLevels = await loadLevels();
  $('login').hidden = true;
  $('level-form').hidden = false;
  validate();
}

$('login-btn').addEventListener('click', () => {
  token = $('token').value.trim();
  if (token) login();
});
if (token) login();

// ---- 表單與檢查 ----
function emojiList() {
  const seg = new Intl.Segmenter('zh', { granularity: 'grapheme' });
  const all = [...seg.segment($('f-emoji').value)].map(s => s.segment).filter(s => s.trim());
  return [...new Set(all)];
}

function validate() {
  const id = $('f-id').value.trim();
  const cols = +$('f-cols').value, rows = +$('f-rows').value;
  const emojis = emojiList();
  const images = [...$('f-images').files];
  const faces = emojis.length + images.length;
  const pairs = cols * rows / 2;

  const preview = $('preview');
  preview.innerHTML = '';
  for (const e of emojis) {
    const span = document.createElement('span');
    span.textContent = e;
    preview.append(span);
  }
  for (const f of images) {
    const img = document.createElement('img');
    img.src = URL.createObjectURL(f);
    preview.append(img);
  }

  let error = '';
  if (!/^[a-z0-9-]+$/.test(id)) error = '關卡 ID 只能用小寫英數與 -。';
  else if (existingLevels.some(l => l.id === id)) error = '關卡 ID 已存在。';
  else if ((cols * rows) % 2) error = '欄數 × 列數必須是偶數。';
  else if (faces < pairs) error = `需要至少 ${pairs} 種圖案，目前 ${faces} 種。`;

  $('check').className = error ? 'msg' : 'msg ok';
  $('check').textContent = error || `OK：${cols}×${rows}，需要 ${pairs} 種圖案，目前 ${faces} 種。`;
  $('save-btn').disabled = !!error;
  return !error;
}

$('level-form').addEventListener('input', validate);

// ---- 儲存 ----
$('level-form').addEventListener('submit', async e => {
  e.preventDefault();
  if (!validate()) return;
  $('save-btn').disabled = true;
  const msg = (text, ok) => {
    $('save-msg').className = ok ? 'msg ok' : 'msg';
    $('save-msg').textContent = text;
  };

  try {
    const id = $('f-id').value.trim();
    const cards = emojiList().map(value => ({ type: 'emoji', value }));

    // 1. 先上傳圖片（失敗也只會留下沒被引用的圖檔）
    const images = [...$('f-images').files];
    for (let i = 0; i < images.length; i++) {
      const ext = images[i].name.split('.').pop().toLowerCase();
      const path = `assets/cards/${id}/${String(i + 1).padStart(2, '0')}.${ext}`;
      msg(`上傳圖片 ${i + 1}/${images.length}…`);
      const res = await api('/contents/' + path, {
        method: 'PUT',
        body: JSON.stringify({ message: `Add card image ${path}`, content: await fileToBase64(images[i]) }),
      });
      if (!res.ok) throw new Error(`圖片上傳失敗（${res.status}）`);
      cards.push({ type: 'image', src: path });
    }

    // 2. 讀取最新的 levels.json，加入新關卡後寫回
    msg('更新 levels.json…');
    const getRes = await api('/contents/levels.json');
    if (!getRes.ok) throw new Error(`讀取 levels.json 失敗（${getRes.status}）`);
    const file = await getRes.json();
    const levels = JSON.parse(base64ToUtf8(file.content));
    if (levels.some(l => l.id === id)) throw new Error('關卡 ID 已存在。');
    levels.push({
      id,
      name: $('f-name').value.trim(),
      difficulty: $('f-diff').value.trim(),
      cols: +$('f-cols').value,
      rows: +$('f-rows').value,
      cards,
    });
    const putRes = await api('/contents/levels.json', {
      method: 'PUT',
      body: JSON.stringify({
        message: `Add level ${id}`,
        content: utf8ToBase64(JSON.stringify(levels, null, 2) + '\n'),
        sha: file.sha,
      }),
    });
    if (!putRes.ok) throw new Error(`寫入 levels.json 失敗（${putRes.status}）`);

    existingLevels = levels;
    msg(`已發布關卡「${id}」，GitHub Pages 約 1 分鐘後更新。`, true);
    $('level-form').reset();
    validate();
  } catch (err) {
    msg(err.message);
    $('save-btn').disabled = false;
  }
});
