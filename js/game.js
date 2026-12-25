const FLIP_BACK_DELAY = 800;

const boardEl = document.getElementById('board');
const timeEl = document.getElementById('time');
const movesEl = document.getElementById('moves');
const resultEl = document.getElementById('result');
const scoresEl = document.getElementById('scores');

let level, flipped, matchedCount, moves, startTime, timerId, locked;

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildDeck() {
  const pairs = level.cols * level.rows / 2;
  const faces = shuffle(level.cards.slice()).slice(0, pairs);
  return shuffle(faces.flatMap((face, i) => [{ face, key: i }, { face, key: i }]));
}

// 手機直向且欄數比列數多時，欄列互換（例：8×6 → 6×8）
function setGrid() {
  const narrowPortrait = matchMedia('(max-width: 600px) and (orientation: portrait)').matches;
  const cols = narrowPortrait && level.cols > level.rows ? level.rows : level.cols;
  boardEl.style.setProperty('--cols', cols);
  boardEl.style.setProperty('--rows', level.cols * level.rows / cols);
}

function renderFace(face) {
  if (face.type === 'image') {
    const img = document.createElement('img');
    img.src = face.src;
    img.alt = '';
    return img;
  }
  const span = document.createElement('span');
  span.textContent = face.value;
  return span;
}

function start() {
  flipped = [];
  matchedCount = 0;
  moves = 0;
  startTime = null;
  locked = false;
  clearInterval(timerId);
  timeEl.textContent = formatTime(0);
  movesEl.textContent = 0;
  resultEl.hidden = true;

  boardEl.innerHTML = '';
  setGrid();
  for (const card of buildDeck()) {
    const btn = document.createElement('button');
    btn.className = 'card';
    btn.dataset.key = card.key;
    const front = document.createElement('div');
    front.className = 'front';
    front.append(renderFace(card.face));
    const back = document.createElement('div');
    back.className = 'back';
    btn.append(front, back);
    btn.addEventListener('click', () => flip(btn));
    boardEl.append(btn);
  }
  renderScores();
}

function flip(btn) {
  if (locked || btn.classList.contains('flipped')) return;
  if (startTime === null) {
    startTime = performance.now();
    timerId = setInterval(() => {
      timeEl.textContent = formatTime(performance.now() - startTime);
    }, 100);
  }
  btn.classList.add('flipped');
  flipped.push(btn);
  if (flipped.length < 2) return;

  moves++;
  movesEl.textContent = moves;
  const [a, b] = flipped;
  flipped = [];
  if (a.dataset.key === b.dataset.key) {
    a.classList.add('matched');
    b.classList.add('matched');
    matchedCount += 2;
    if (matchedCount === level.cols * level.rows) win();
  } else {
    locked = true;
    setTimeout(() => {
      a.classList.remove('flipped');
      b.classList.remove('flipped');
      locked = false;
    }, FLIP_BACK_DELAY);
  }
}

function win() {
  clearInterval(timerId);
  const ms = performance.now() - startTime;
  timeEl.textContent = formatTime(ms);
  const prev = getScores(level.id)[0];
  const rank = addScore(level.id, ms, moves);
  document.getElementById('win-rank').textContent = rank ? `✦ 第 ${rank} 名 ✦` : '再接再厲！';
  document.getElementById('win-time').textContent = formatTime(ms);
  document.getElementById('win-moves').textContent = moves + ' 步';
  document.getElementById('win-prev').textContent = prev ? formatTime(prev.ms) : '—';
  resultEl.hidden = false;
  renderScores(rank);
}

function renderScores(highlight) {
  const scores = getScores(level.id);
  scoresEl.innerHTML = scores.length
    ? scores.map((s, i) => `<li${i + 1 === highlight ? ' class="me"' : ''}><span>${i + 1}　${formatTime(s.ms)}</span><span>${s.moves} 步</span></li>`).join('')
    : '<li>尚無紀錄，翻開第一張牌開始計時</li>';
}

async function init() {
  const id = new URLSearchParams(location.search).get('level');
  level = (await loadLevels()).find(l => l.id === id);
  if (!level) {
    location.href = 'index.html';
    return;
  }
  document.getElementById('title').textContent = level.name;
  document.getElementById('sub').textContent = `${level.difficulty}・${level.cols}×${level.rows}`;
  document.title = `${level.name}｜記憶翻牌小遊戲`;
  document.querySelectorAll('.restart').forEach(b => b.addEventListener('click', start));
  matchMedia('(max-width: 600px) and (orientation: portrait)').addEventListener('change', setGrid);
  start();
}

init();
