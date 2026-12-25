// 首頁與遊戲頁共用：讀關卡、讀寫成績、格式化時間

async function loadLevels() {
  const res = await fetch('levels.json?t=' + Date.now());
  return res.json();
}

function getScores(levelId) {
  try {
    return JSON.parse(localStorage.getItem('scores:' + levelId)) || [];
  } catch {
    return [];
  }
}

// 加入一筆成績，回傳名次（1~3），沒進前三回傳 0
function addScore(levelId, ms, moves) {
  const entry = { ms, moves, date: Date.now() };
  const scores = getScores(levelId).concat(entry);
  scores.sort((a, b) => a.ms - b.ms || a.moves - b.moves);
  const top = scores.slice(0, 3);
  try {
    localStorage.setItem('scores:' + levelId, JSON.stringify(top));
  } catch {}
  return top.indexOf(entry) + 1;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
}

function formatTime(ms) {
  const s = ms / 1000;
  const m = Math.floor(s / 60);
  return String(m).padStart(2, '0') + ':' + (s % 60).toFixed(1).padStart(4, '0');
}
