(() => {
  'use strict';
  const app = document.getElementById('app');
  function showNuggets() {
    const badge = document.getElementById('course-nuggets');
    if (!badge) return;
    try {
      const raw = localStorage.getItem('nessy.animals.course.nuggets');
      badge.textContent = raw !== null && /^\d+$/.test(raw) ? '◆ ' + raw : '';
    } catch (_) { badge.textContent = ''; }
  }
  let gameShell = null, gameFrame = null;
  function openGame() {
    if (gameShell && gameFrame) {
      gameShell.hidden = false;
      gameFrame.contentWindow.postMessage({type:'nessy-course-resume'}, location.origin);
      return;
    }
    const shell = document.createElement('div');
    shell.className = 'course-game-shell';
    const frame = document.createElement('iframe');
    frame.title = 'Reading and Spelling game';
    frame.setAttribute('allow', 'autoplay; fullscreen');
    frame.setAttribute('allowfullscreen', '');
    frame.src = 'course-game.html?stage=106217';
    shell.append(frame); document.body.append(shell);
    gameShell = shell; gameFrame = frame;
    window.addEventListener('message', event => {
      if (event.origin !== location.origin || event.source !== frame.contentWindow || event.data?.type !== 'nessy-course-return') return;
      if (Number.isSafeInteger(event.data.nuggets) && event.data.nuggets >= 0) {
        try { localStorage.setItem('nessy.animals.course.nuggets', String(event.data.nuggets)); } catch (_) {}
      }
      shell.hidden = true; showNuggets();
    });
  }
  const islands = Array.from({length:10}, (_, i) => i + 1);
  app.innerHTML = `<div class="course-wrap"><div class="intro"><div><span class="tag">READING & SPELLING</span><h1>Choose an island</h1><p>Choose Island 1 to start playing.</p></div></div><div class="island-grid">${islands.map(number=>`<button class="island-card" data-island="${number}" ${number===1?'':'disabled'}><img src="assets/course/island-${number}.png" ${number===1?'fetchpriority="high"':'loading="lazy"'} alt=""><b>Island ${number}${number===1?' · Play':' · Coming later'}</b></button>`).join('')}</div></div>`;
  app.querySelectorAll('[data-island]').forEach(button => button.addEventListener('click', () => { if (Number(button.dataset.island) === 1) openGame(); }));
  showNuggets();
})();
