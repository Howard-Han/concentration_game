// 背景音樂：預設開啟、循環播放；開關狀態跨頁記住，換頁時從原本的位置接著播
(function () {
  const audio = new Audio('assets/music/bgm.wav');
  audio.loop = true;
  audio.volume = 0.4;

  let on = true;
  try { on = localStorage.getItem('music') !== 'off'; } catch {}
  try {
    const t = parseFloat(sessionStorage.getItem('music-time'));
    if (t) audio.currentTime = t;
  } catch {}

  const btn = document.createElement('button');
  btn.className = 'music';
  btn.textContent = '♪';
  document.body.append(btn);

  function render() {
    btn.classList.toggle('off', !on);
    btn.setAttribute('aria-pressed', on);
    btn.setAttribute('aria-label', on ? '關閉背景音樂' : '開啟背景音樂');
    btn.title = btn.getAttribute('aria-label');
  }

  // 瀏覽器不允許未互動就播放聲音：被擋時，等玩家第一次點擊或按鍵再播
  function play() {
    audio.play().catch(() => {
      const unlock = e => {
        if (e.target === btn) return; // 點音樂按鈕本身交給 click 處理
        document.removeEventListener('pointerdown', unlock);
        document.removeEventListener('keydown', unlock);
        if (on) audio.play().catch(() => {});
      };
      document.addEventListener('pointerdown', unlock);
      document.addEventListener('keydown', unlock);
    });
  }

  btn.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem('music', on ? 'on' : 'off'); } catch {}
    on ? audio.play().catch(() => {}) : audio.pause();
    render();
  });

  addEventListener('pagehide', () => {
    try { sessionStorage.setItem('music-time', audio.currentTime); } catch {}
  });

  render();
  if (on) play();
})();
