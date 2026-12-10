(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NessyStageResults = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  function createStageResultReceiver({stageId, gameId, total, save, allowEarlyEnd = false}) {
    if (!/^\d+$/.test(stageId) || typeof gameId !== 'string' || !gameId || !Number.isInteger(total) || total < 1 || typeof save !== 'function') throw Error('invalid stage configuration');
    let active = false;
    return {
      start() { if (active) return false; active = true; return true; },
      cancel() { active = false; },
      accept(id, hits, misses, singlePlayer, time) {
        const answered = hits + misses;
        if (!active || id !== gameId || singlePlayer !== true || !Number.isInteger(hits) || !Number.isInteger(misses) || hits < 0 || misses < 0 || answered > total || (allowEarlyEnd ? answered < 1 : answered !== total) || typeof time !== 'string') return false;
        const result = {stageId, gameId, hits, misses, time};
        if (allowEarlyEnd) Object.assign(result, {total, endedEarly: answered < total});
        save(result);
        active = false;
        return true;
      },
    };
  }
  return {createStageResultReceiver};
});
