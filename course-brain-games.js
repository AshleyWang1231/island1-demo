(function(root, factory) {
  const games = factory();
  if (typeof module === 'object' && module.exports) module.exports = games;
  else root.NessyBrainGames = games;
})(typeof globalThis === 'object' ? globalThis : this, function() {
  'use strict';
  return Object.freeze({'106253':2, '106477':8});
});
