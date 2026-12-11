(() => {
  const app = document.getElementById('app');
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let data, videos = {}, worksheets = {};
  const games = new Set([...Object.keys(window.NessyCourseGames), ...Object.keys(window.NessyBrainGames)]);
  function gameLabel(id) {
    try {
      const r=JSON.parse(localStorage.getItem('nessy.animals.course.stage.'+id));
      if (r && String(r.stageId)===String(id) && r.total===10 && r.endedEarly===true && Number.isInteger(r.hits) && Number.isInteger(r.misses) && r.hits>=0 && r.misses>=0 && r.hits+r.misses>0 && r.hits+r.misses<10) return `▶ Try again · ${r.hits}/10 (${r.hits+r.misses} answered)`;
      if (r && String(r.stageId)===String(id) && Number.isInteger(r.hits) && Number.isInteger(r.misses) && r.hits>=0 && r.misses>=0 && r.hits+r.misses===10) return `▶ Play · ${r.hits}/10`;
    } catch (_) {}
    return '▶ Play';
  }
  function showNuggets() {
    const badge = document.getElementById('course-nuggets');
    if (!badge) return;
    try {
      const raw = localStorage.getItem('nessy.animals.course.nuggets');
      badge.textContent = raw !== null && /^\d+$/.test(raw) ? '◆ ' + raw : '';
    } catch (_) { badge.textContent = ''; }
  }
  showNuggets();
  let gameShell = null, gameFrame = null;
  function openGame(stageId) {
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
    frame.src = 'course-game.html?stage=' + encodeURIComponent(stageId);
    shell.append(frame);
    document.body.append(shell);
    gameShell = shell; gameFrame = frame;
    const onReturn = event => {
      if (event.origin !== location.origin || event.source !== frame.contentWindow || event.data?.type !== 'nessy-course-return') return;
      if (Number.isSafeInteger(event.data.nuggets) && event.data.nuggets >= 0) {
        try { localStorage.setItem('nessy.animals.course.nuggets', String(event.data.nuggets)); } catch (_) {}
        showNuggets();
      }
      shell.hidden = true;
      history.replaceState(null, '', location.pathname);
      map();
    };
    window.addEventListener('message', onReturn);
  }
  function map() {
    app.innerHTML = `<div class="course-wrap"><div class="intro"><div><span class="tag">READING & SPELLING</span><h1>Choose an island</h1><p>Choose Island 1 to start playing.</p></div></div><div class="island-grid">${data.islands.map(i=>`<button class="island-card" data-island="${i.number}" ${i.number===1?'':'disabled'}><img src="assets/course/island-${i.number}.png" alt=""><b>Island ${i.number}${i.number===1?' · Play':' · Coming later'}</b></button>`).join('')}</div></div>`;
    app.querySelectorAll('[data-island]').forEach(b=>b.addEventListener('click',()=>{if(Number(b.dataset.island)===1) openGame('106217');}));
    window.scrollTo(0,0);
  }
  function island(number) {
    const item=data.islands.find(i=>i.number===number);if(!item)return map();
    app.innerHTML=`<div class="course-wrap"><button class="back" id="back">← All islands</button><div class="panel"><div class="panel-head"><img src="assets/course/island-${number}.png" alt=""><div><span class="tag" style="color:#4b8aa6">READING & SPELLING</span><h2>Island ${number}</h2><p>Choose a lesson</p></div></div><div class="lesson-list">${item.lessons.map(l=>`<button class="lesson" data-lesson="${l.number}"><span class="num">${l.number}</span><span><strong>${escape(l.name)}</strong><small>${l.journeys.length} learning ${l.journeys.length===1?'journey':'journeys'}</small></span><span class="arrow">›</span></button>`).join('')}</div></div></div>`;
    document.getElementById('back').onclick=map;app.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>lesson(number,Number(b.dataset.lesson)));window.scrollTo(0,0);
  }
  function lesson(islandNumber,number) {
    const islandData=data.islands.find(i=>i.number===islandNumber);const entry=islandData?.lessons.find(l=>l.number===number);if(!entry)return map();
    app.innerHTML=`<div class="course-wrap"><button class="back" id="back">← Island ${islandNumber}</button><div class="panel"><div class="panel-head"><span class="num">${entry.number}</span><div><span class="tag" style="color:#4b8aa6">ISLAND ${islandNumber} · LESSON ${entry.number}</span><h2>${escape(entry.name)}</h2><p>Learning activities</p></div></div><div class="lesson-detail"><div class="notice"><strong>Classic games are being connected.</strong> Activities marked Play are ready to try.<br><a class="classic-button" href="legacy.html">Open classic programme →</a></div>${entry.journeys.map(j=>`<section class="journey"><h3>${escape(j.name)}</h3>${j.stages.map(s=>videos[s.id]?`<button class="stage stage-video" data-video="${s.id}"><span>${escape(s.name)}</span><small>▶ Watch</small></button>`:games.has(String(s.id))?`<a class="stage stage-video" href="course-game.html?stage=${encodeURIComponent(s.id)}"><span>${escape(s.name)}</span><small>${gameLabel(s.id)}</small></a>`:worksheets[s.id]?`<a class="stage stage-video" href="${escape(worksheets[s.id])}" target="_blank" rel="noopener noreferrer"><span>${escape(s.name)}</span><small>↗ Open worksheet</small></a>`:`<div class="stage"><span>${escape(s.name)}</span><small>Not yet linked</small></div>`).join('')}</section>`).join('')}<p class="caption">Course sequence: Reading & Spelling en-GB 4.0.2. Games and learning progress are still being connected.</p></div></div></div>`;
    app.querySelectorAll('[data-video]').forEach(button => button.onclick = () => {
      const stage = entry.journeys.flatMap(j => j.stages).find(s => String(s.id) === button.dataset.video);
      if (!stage || !videos[stage.id]) return;
      app.innerHTML = `<div class="course-wrap"><button class="back" id="video-back">← ${escape(entry.name)}</button><div class="panel video-panel"><h2>${escape(stage.name)}</h2><video controls playsinline preload="metadata" src="${escape(videos[stage.id])}">Your browser cannot play this video.</video></div></div>`;
      document.getElementById('video-back').onclick = () => lesson(islandNumber, number);
      window.scrollTo(0,0);
    });
    document.getElementById('back').onclick=()=>island(islandNumber);window.scrollTo(0,0);
  }
  const home = document.getElementById('home'); if (home) home.onclick=()=>{if(data)map()};
  Promise.all([fetch('course-index.json').then(r=>{if(!r.ok)throw Error('course data unavailable');return r.json()}),fetch('island-1-videos.json').then(r=>r.ok?r.json():{}).catch(()=>({})),fetch('island-1-worksheets.json').then(r=>r.ok?r.json():{}).catch(()=>({}))]).then(([result,videoIndex,worksheetIndex])=>{data=result;videos=videoIndex;worksheets=worksheetIndex;map()}).catch(()=>{app.innerHTML='<div class="course-wrap"><div class="error">The course list could not be loaded. <a href="legacy.html">Open the classic programme</a></div></div>'});
})();
