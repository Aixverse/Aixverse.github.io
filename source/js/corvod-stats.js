/*! Corvod Blog Lightweight Visitor Analytics (<2KB, PJAX-aware) */
(function () {
  'use strict';
  var ENDPOINT = 'https://stats.corvod.com/hit';

  // Allow owner to toggle ignore_me via ?ignore_me=1 / ?ignore_me=0
  try {
    var sp = new URLSearchParams(location.search);
    if (sp.get('ignore_me') === '1') localStorage.setItem('corvod_ignore_me', '1');
    if (sp.get('ignore_me') === '0') localStorage.removeItem('corvod_ignore_me');
  } catch (e) {}

  var host = location.hostname;
  var forceTest = location.search.indexOf('stats_test=1') !== -1;
  if (!forceTest && (host === 'localhost' || host === '127.0.0.1' || host === '')) return;
  try {
    if (!forceTest && localStorage.getItem('corvod_ignore_me') === '1') return;
  } catch (e) {}

  function getVisitor() {
    try {
      var vid = localStorage.getItem('corvod_vid');
      if (vid) return { id: vid, isNew: false };
      vid = 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      localStorage.setItem('corvod_vid', vid);
      return { id: vid, isNew: true };
    } catch (e) {
      return { id: 'anon', isNew: false };
    }
  }

  function parseUA() {
    var ua = navigator.userAgent || '';
    var device = /iPad|Tablet|PlayBook/i.test(ua) || (navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua))
      ? '平板'
      : (/Mobile|Android|iPhone|iPod/i.test(ua) ? '手机' : '电脑');
    var os = /iPhone|iPad|iPod/i.test(ua) ? 'iOS'
      : /Android/i.test(ua) ? 'Android'
      : /Mac OS X|Macintosh/i.test(ua) ? 'macOS'
      : /Windows/i.test(ua) ? 'Windows'
      : /Linux/i.test(ua) ? 'Linux' : '其他';
    var browser = /MicroMessenger/i.test(ua) ? '微信'
      : /Edg\//i.test(ua) ? 'Edge'
      : /Chrome\//i.test(ua) && !/Chromium/i.test(ua) ? 'Chrome'
      : /Firefox\//i.test(ua) ? 'Firefox'
      : /Safari\//i.test(ua) ? 'Safari' : '其他';
    return { device: device, os: os, browser: browser, screen: window.screen.width + '×' + window.screen.height };
  }

  function send(payload, useBeacon) {
    var body = JSON.stringify(payload);
    if (useBeacon && navigator.sendBeacon) {
      try {
        navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain;charset=UTF-8' }));
        return;
      } catch (e) {}
    }
    try {
      fetch(ENDPOINT, { method: 'POST', body: body, keepalive: true, mode: 'cors' }).catch(function () {});
    } catch (e) {}
  }

  var currentId = null;
  var startTs = 0;
  var maxScroll = 0;
  var envInfo = parseUA();

  function calcScroll() {
    var doc = document.documentElement;
    var scrollTop = window.pageYOffset || doc.scrollTop || 0;
    var scrollH = Math.max(doc.scrollHeight, document.body ? document.body.scrollHeight : 0) - window.innerHeight;
    if (scrollH <= 0) return 100;
    return Math.min(100, Math.max(0, Math.round((scrollTop / scrollH) * 100)));
  }

  function onScroll() {
    var s = calcScroll();
    if (s > maxScroll) maxScroll = s;
  }

  function flushLeave() {
    if (!currentId || !startTs) return;
    var dur = Math.max(1, Math.round((Date.now() - startTs) / 1000));
    onScroll();
    send({ type: 'leave', id: currentId, duration_sec: dur, scroll_depth: maxScroll }, true);
  }

  function startPage(isFirst) {
    currentId = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    startTs = Date.now();
    maxScroll = calcScroll();
    var v = getVisitor();
    var ref = isFirst ? (document.referrer || '') : '';
    try {
      if (ref && new URL(ref).hostname === location.hostname) ref = '';
    } catch (e) {}
    var path = '/';
    try { path = decodeURIComponent(location.pathname || '/'); } catch (e) { path = location.pathname || '/'; }
    var title = (document.title || '').replace(/\s*\|\s*Welcome to Jackson's blog$/i, '').trim() || path;
    send({
      type: 'enter',
      id: currentId,
      visitor_id: v.id,
      is_new: isFirst && v.isNew,
      path: path,
      title: title,
      referrer: ref,
      duration_sec: 0,
      scroll_depth: maxScroll,
      device: envInfo.device,
      os: envInfo.os,
      browser: envInfo.browser,
      screen: envInfo.screen
    }, false);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') flushLeave();
  });
  window.addEventListener('pagehide', flushLeave);
  document.addEventListener('pjax:send', flushLeave);
  document.addEventListener('pjax:complete', function () { startPage(false); });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { startPage(true); });
  } else {
    startPage(true);
  }
})();
