/* 访客统计埋点 —— 由管理后台生成，请勿手动修改 */
(function () {
  'use strict';
  var ENABLED = true;
  var ENDPOINT = 'http://localhost:3999/api/track';
  if (!ENABLED) return;
  // 线上公网页面不发往 localhost 的请求：数据本来就回不到本机，
  // 还会被浏览器当成「访问此设备上的其他应用和服务」弹出权限框
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return;
  // 不统计后台页面自身
  if (location.port === '3999' && /localhost|127\.0\.0\.1/.test(location.hostname)) return;

  var KEY = 'site_visitor_id';
  var id;
  try { id = localStorage.getItem(KEY); } catch (e) {}
  if (!id) {
    id = 'v-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    try { localStorage.setItem(KEY, id); } catch (e) {}
  }
  var pid = 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  var start = Date.now();

  function post(data, beacon) {
    try {
      var s = JSON.stringify(data);
      if (beacon && navigator.sendBeacon) {
        navigator.sendBeacon(ENDPOINT, new Blob([s], { type: 'application/json' }));
        return;
      }
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: s,
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }
  function elapsed() { return Math.max(1, Math.round((Date.now() - start) / 1000)); }

  function geoLookup() {
    return new Promise(function (resolve) {
      var done = false;
      var timer = setTimeout(function () { if (!done) { done = true; resolve(null); } }, 1200);
      try {
        fetch('https://ipapi.co/json/', { mode: 'cors' })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (done) return;
            done = true; clearTimeout(timer);
            resolve(j && j.ip ? j : null);
          })
          .catch(function () { if (!done) { done = true; clearTimeout(timer); resolve(null); } });
      } catch (e) { clearTimeout(timer); resolve(null); }
    });
  }

  geoLookup().then(function (geo) {
    post({
      type: 'pv',
      id: id,
      pid: pid,
      url: location.pathname + location.search,
      title: document.title,
      ref: document.referrer,
      ua: navigator.userAgent,
      screen: (window.screen ? window.screen.width + 'x' + window.screen.height : ''),
      geo: geo ? { country: geo.country_name, region: geo.region, city: geo.city, countryCode: geo.country_code } : null
    });
  });

  function sendDuration(beacon) { post({ type: 'dur', pid: pid, dur: elapsed() }, beacon); }
  window.addEventListener('pagehide', function () { sendDuration(true); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') sendDuration(false);
  });
  // 停留较久时定期续报，避免直接关窗丢数据
  setInterval(function () { if (elapsed() > 60) sendDuration(false); }, 60000);
})();
