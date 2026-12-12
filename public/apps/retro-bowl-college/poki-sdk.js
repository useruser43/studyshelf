(function () {
  var done = function () { return Promise.resolve(false); };
  window.PokiSDK = new Proxy({}, { get: function (_, k) {
    if (k === 'getURLParam') return function () { return ''; };
    if (k === 'getLanguage') return function () { return (navigator.language || 'en').slice(0, 2); };
    return done;
  } });
})();
