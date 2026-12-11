(() => {
  'use strict';
  if (navigator.connection?.saveData) return;
  // Match the WebAssembly feature probes used by the bundled Ruffle version.
  const features = [
    [0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,3,1,0,1,10,14,1,12,0,65,0,65,0,65,0,252,10,0,0,11],
    [0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,7,1,5,0,208,112,26,11],
    [0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,12,1,10,0,67,0,0,0,0,252,0,26,11],
    [0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,8,1,6,0,65,0,192,26,11],
    [0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11],
  ];
  let modern = false;
  try { modern = features.every(bytes => WebAssembly.validate(new Uint8Array(bytes))); } catch (_) {}
  const files = [
    'course-game.html?stage=106217', 'course-host.js', 'course-game.js', 'course-persistence.js', 'sqljs/sql-wasm.js',
    'ruffle/' + (modern ? '172de42e6619eac8f371.wasm' : '878d548199cddef07035.wasm'),
    'ruffle/ruffle.js', 'sqljs/sql-wasm.wasm', 'manifest.json', 'nlp-course.swf',
    'assets/animals/cat-acting.png', 'assets/animals/dog-acting.png', 'assets/animals/bush.png',
    'system/features/master_menu/master_menu.swf', 'system/features/profile_control/profile-course.swf',
    'system/data/config-course.xml', 'system/data/wordlists-course.xml',
    'assets/stage-wordlists/stage_106217/stage_106217.xml',
    'resources/games/gorilla_tickler/gorilla_tickler_course.swf',
  ];
  const prefetch = () => files.forEach(href => {
    const link = document.createElement('link');
    link.rel = 'prefetch'; link.href = href; document.head.append(link);
  });
  if (window.requestIdleCallback) requestIdleCallback(prefetch, {timeout: 1000});
  else setTimeout(prefetch, 0);
})();
