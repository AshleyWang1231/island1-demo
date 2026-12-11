(function () {
  'use strict';
  const stageId = new URLSearchParams(location.search).get('stage');
  const brain = !!(window.NessyBrainGames && window.NessyBrainGames[stageId]);
  const lesson = brain ? window.NessyBrainGames[stageId] : window.NessyCourseGames[stageId];
  const gameId = brain ? 'SC16IR93' : 'JP7IM4NZ';
  const status = document.createElement('p');
  status.id = 'course-status';
  status.setAttribute('role', 'status');
  document.addEventListener('DOMContentLoaded', () => {
    if (brain) document.body.classList?.add('brain-game');
    document.body.append(status);
  });
  if (!lesson) {
    status.textContent = 'This activity is not available yet.';
    return;
  }
  const receiver = window.NessyStageResults.createStageResultReceiver({
    stageId, gameId, total: 10, allowEarlyEnd: brain,
    save: result => localStorage.setItem('nessy.animals.course.stage.' + stageId, JSON.stringify(result)),
  });
  let requested = false;
  window.nlpGetCourseStage = () => stageId;
  let pendingSave = null;
  let suspended = false;
  let completed = false;
  let gameStarted = false;
  function playerControl(action) {
    try { document.querySelector('ruffle-player')?.ruffle()?.[action]?.(); } catch (_) {}
  }
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== window.parent || event.data?.type !== 'nessy-course-resume') return;
    suspended = false;
    playerControl('play');
    if (completed) {
      completed = false;
      receiver.cancel();
      document.body.classList?.remove('report-phase', 'game-visible', 'animal-report-visible', 'animal-cave-visible', 'animal-cave-hero', 'animal-outro-visible');
      status.textContent = '';
      try {
        if (!document.querySelector('ruffle-player')?.nlpLaunchProbe(stageId)) throw Error('restart failed');
      } catch (_) { status.textContent = 'The activity could not restart. Please reload and try again.'; }
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    const back = document.getElementById('course-back');
    back.href = 'index.html#lesson-1-' + encodeURIComponent(lesson);
    back.addEventListener('click', async event => {
      const embedded = window.parent && window.parent !== window;
      if (!pendingSave && !embedded) { saveNuggets(); return; }
      event.preventDefault();
      if (pendingSave && !await pendingSave) return;
      if (embedded) {
        if (!await window.nlpCourseCommit()) { status.textContent = 'Progress could not be saved. Please try again.'; return; }
        const nuggets = typeof window.nlpCourseNuggets === 'function' ? window.nlpCourseNuggets() : null;
        if (gameStarted) completed = true;
        suspended = true;
        playerControl('pause');
        window.parent.postMessage({type: 'nessy-course-return', hash: '', nuggets}, location.origin);
      }
      else { saveNuggets(); location.href = back.href; }
    });
  });
  function saveNuggets() {
    try {
      const count = typeof window.nlpCourseNuggets === 'function' ? window.nlpCourseNuggets() : null;
      if (Number.isSafeInteger(count) && count >= 0) localStorage.setItem('nessy.animals.course.nuggets', String(count));
    } catch (_) {}
  }
  window.nlpProbeHomeReady = () => {
    if (requested) return;
    requested = true;
    setTimeout(() => {
      try {
        const player = document.querySelector('ruffle-player');
        if (!receiver.start() || !player || !player.nlpLaunchProbe(stageId)) {
          receiver.cancel();
          status.textContent = 'The activity could not start. Please reload and try again.';
        }
      } catch (error) {
        receiver.cancel();
        status.textContent = 'The activity could not start. Please reload and try again.';
      }
    }, 0);
  };
  window.nlpProbeGameStarted = (id, wordlist) => {
    if (id === gameId && wordlist === 'stage_' + stageId) { gameStarted = true; receiver.start(); window.nlpAnimalPreload?.(); document.body.classList?.add('game-visible'); if (suspended) playerControl('pause'); }
    else receiver.cancel();
  };
  window.nlpProbeGameResults = (id, hits, misses, single, time, legacyError, wordlist) => {
    if (wordlist !== 'stage_' + stageId) return;
    if (pendingSave) return;
    completed = true;
    if (typeof window.nlpAnimalScore === 'function') window.nlpAnimalScore(hits, hits + misses);
    document.body.classList?.add('report-phase');
    const operation = (async () => {
      status.textContent = 'Saving your activity…';
      try {
        if (legacyError !== false || !await window.nlpCourseCommit()) throw Error('legacy save failed');
        if (!receiver.accept(id, hits, misses, single, time)) throw Error('invalid result');
        status.textContent = 'Activity result saved: ' + hits + '/10' + (brain && hits + misses < 10 ? ' (' + (hits + misses) + ' answered)' : '') + '.';
        return true;
      } catch (error) {
        status.textContent = 'The activity result could not be saved in this browser.';
        return false;
      }
    })();
    pendingSave = operation;
    operation.then(() => { if (pendingSave === operation) pendingSave = null; });
  };
})();
