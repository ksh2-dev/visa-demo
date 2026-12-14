// インドの申請書（モック・静的版）の共通の処理。作成：当方（Claude）2026-12-09。本物のサイトのスクリプトは使わない（自作）。
// 役目：(1) ロゴの代わりのモザイクの絵を描く (2) ページをまたぐ値をタブの sessionStorage に置く（どこへも送らない）
//       (3) フォームの送信を、次のページへの移動に置き換える（GitHub Pages は静的なので POST を受けられない）
'use strict';
window.MockIndia = (function () {
  var KEY = 'mockIndiaEvisa';
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY)) || { pages: {} }; } catch (e) { return { pages: {} }; } }
  function save(s) { sessionStorage.setItem(KEY, JSON.stringify(s)); }
  // 色の四角を並べた絵。本物の紋章・ロゴの画像からは作っていない
  function mosaic(canvas) {
    var w = +canvas.getAttribute('width'), h = +canvas.getAttribute('height'), g = canvas.getContext('2d'), n = 8;
    var cols = ['#e08a2c', '#ffffff', '#2e7d32', '#0d477c', '#9e9e9e', '#c9b37e'];
    var seed = 7;
    for (var y = 0; y < h; y += n) for (var x = 0; x < w; x += n) { seed = (seed * 9301 + 49297) % 233280; g.fillStyle = cols[seed % cols.length]; g.fillRect(x, y, n - 1, n - 1); }
  }
  function formValues(form) {
    var o = {};
    Array.prototype.forEach.call(form.elements, function (e) {
      if (!e.name || e.type === 'button' || e.type === 'submit') return;
      if ((e.type === 'radio' || e.type === 'checkbox') && !e.checked) return;
      if (e.multiple) { o[e.name] = Array.prototype.filter.call(e.options, function (x) { return x.selected; }).map(function (x) { return x.value; }); return; }
      o[e.name] = e.value;
    });
    return o;
  }
  // 申請番号（仮）を、ページの中の印（J000000000M）と置き換える
  function showAppId() {
    var s = load();
    if (!s.appId) return;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var t;
    while ((t = w.nextNode())) if (t.nodeValue.indexOf('J000000000M') >= 0) t.nodeValue = t.nodeValue.split('J000000000M').join(s.appId);
  }
  // 次のページへ。page は保存の鍵、next は移る先のファイル
  function goNext(form, page, next) {
    var s = load();
    s.pages[page] = formValues(form);
    if (!s.appId) s.appId = 'J' + String(Math.floor(Math.random() * 1e9)).padStart(9, '0') + 'M';
    save(s);
    location.href = next;
  }
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('canvas.mosaic'), mosaic);
    showAppId();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  return { load: load, save: save, goNext: goNext, showAppId: showAppId };
})();
