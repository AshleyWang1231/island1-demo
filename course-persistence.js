(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.NessyCoursePersistence = api;
})(typeof globalThis === 'object' ? globalThis : this, function () {
  'use strict';
  function createPersistenceQueue(write) {
    let latest, version = 0, savedVersion = 0, tail = Promise.resolve(true);
    return {
      mark(snapshot) { latest = snapshot; version++; },
      flush() {
        const operation = tail.then(async () => {
          if (savedVersion === version) return true;
          const targetVersion = version, snapshot = latest;
          let ok = false;
          try { ok = await write(snapshot); } catch (_) { ok = false; }
          if (ok) savedVersion = targetVersion;
          return !!ok;
        });
        tail = operation;
        return operation;
      },
    };
  }
  return {createPersistenceQueue};
});
