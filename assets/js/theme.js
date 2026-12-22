/* 右上角「墨 / 白」主题切换：黑金 ⇄ 白色，并记住访客选择。 */
(function () {
  'use strict';

  var KEY = 'xianyun-theme';
  var root = document.documentElement;
  var button = document.querySelector('.theme-switch');
  var themeColor = document.getElementById('theme-color');
  if (!button) return;

  var COLORS = { dark: '#070b11', light: '#f1ece3' };
  var LABELS = {
    dark: '当前为墨色风格，点击切换为白色',
    light: '当前为白色风格，点击切换为墨色'
  };

  function sync(theme) {
    root.dataset.theme = theme;
    if (themeColor) themeColor.setAttribute('content', COLORS[theme]);
    button.setAttribute('aria-label', LABELS[theme]);
    button.setAttribute('title', theme === 'dark' ? '切换为白色风格' : '切换为墨色风格');
  }

  function save(theme) {
    try { localStorage.setItem(KEY, theme); } catch (e) {}
  }

  // 刷新后沿用上次主题；也可由 index.html / white.html 的默认值决定首次进入。
  sync(root.dataset.theme === 'light' ? 'light' : 'dark');

  button.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';

    function apply() {
      sync(next);
      save(next);
    }

    // Chromium 支持时用原生淡入淡出过渡；其他浏览器直接切换。
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  });
})();
