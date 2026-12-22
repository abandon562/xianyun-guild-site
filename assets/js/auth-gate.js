/* 入站密码门：访问任意页面前先输入站点密码。
   说明：纯静态站点的前端口令只用于挡住普通访客，不能替代服务端鉴权。 */
(function () {
  'use strict';

  var STORE_KEY = 'xianyun-access';
  var SALT = 'xianyun:';
  var HASH = '48f219c83b3d7ab92f40bd561489058e874428f554d93c03e423d28b0b668a00';
  var FALLBACK_B64 = 'TW9qaW56aHU=';
  var root = document.documentElement;
  var unlocked = false;
  var gate = null;
  var busy = false;

  try { unlocked = window.sessionStorage.getItem(STORE_KEY) === HASH; } catch (e) {}
  if (!unlocked) root.classList.add('auth-locked');

  function fallbackCheck(value) {
    try {
      return window.btoa(unescape(encodeURIComponent(value))) === FALLBACK_B64;
    } catch (e) {
      return false;
    }
  }

  function verify(value) {
    if (window.crypto && window.crypto.subtle && window.TextEncoder) {
      try {
        var bytes = new TextEncoder().encode(SALT + value);
        return window.crypto.subtle.digest('SHA-256', bytes).then(function (buffer) {
          var view = new Uint8Array(buffer);
          var hex = '';
          for (var i = 0; i < view.length; i++) hex += ('0' + view[i].toString(16)).slice(-2);
          return hex === HASH;
        }).catch(function () { return fallbackCheck(value); });
      } catch (e) {}
    }
    return Promise.resolve(fallbackCheck(value));
  }

  function buildGate() {
    if (gate) return;
    gate = document.createElement('div');
    gate.className = 'auth-gate';
    gate.id = 'auth-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'auth-gate-title');
    gate.innerHTML =
      '<div class="auth-gate__scene" aria-hidden="true"></div>' +
      '<div class="panel auth-gate__card">' +
        '<svg class="corner corner--tl" aria-hidden="true"><use href="#ornament-corner"></use></svg>' +
        '<svg class="corner corner--tr" aria-hidden="true"><use href="#ornament-corner"></use></svg>' +
        '<svg class="corner corner--bl" aria-hidden="true"><use href="#ornament-corner"></use></svg>' +
        '<svg class="corner corner--br" aria-hidden="true"><use href="#ornament-corner"></use></svg>' +
        '<svg class="auth-gate__crest" aria-hidden="true"><use href="#icon-emblem"></use></svg>' +
        '<p class="auth-gate__kicker">XIANYUN SOCIETY <span aria-hidden="true">·</span> 百业档案</p>' +
        '<h1 class="auth-gate__title" id="auth-gate-title">闲云社</h1>' +
        '<p class="auth-gate__sub">闲云野鹤 <span aria-hidden="true">·</span> 相聚于此</p>' +
        '<form class="auth-gate__form" id="auth-form" novalidate>' +
          '<label class="auth-gate__label" for="auth-password">请输入访问密码</label>' +
          '<input class="auth-gate__input" id="auth-password" name="password" type="password" autocomplete="current-password" placeholder="输入密码后启封档案" spellcheck="false" autocapitalize="off" required>' +
          '<button class="auth-gate__btn" id="auth-submit" type="submit">进入闲云社</button>' +
          '<p class="auth-gate__error" id="auth-error" role="alert" aria-live="assertive"></p>' +
        '</form>' +
        '<p class="auth-gate__note">仅供百业成员交流与查阅</p>' +
      '</div>';
    document.body.appendChild(gate);

    var form = document.getElementById('auth-form');
    var input = document.getElementById('auth-password');
    var button = document.getElementById('auth-submit');
    var error = document.getElementById('auth-error');

    function showError(message) {
      error.textContent = message;
      input.setAttribute('aria-invalid', 'true');
      form.classList.remove('is-error');
      void form.offsetWidth;
      form.classList.add('is-error');
      input.focus();
    }

    input.addEventListener('input', function () {
      if (error.textContent) error.textContent = '';
      input.removeAttribute('aria-invalid');
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (busy) return;
      var value = input.value.trim();
      if (!value) {
        showError('请输入访问密码');
        return;
      }
      busy = true;
      button.disabled = true;
      button.textContent = '正在验印…';
      verify(value).then(function (ok) {
        busy = false;
        button.disabled = false;
        button.textContent = '进入闲云社';
        if (!ok) {
          showError('密码不正确，请再试一次');
          input.select();
          return;
        }
        unlocked = true;
        try { window.sessionStorage.setItem(STORE_KEY, HASH); } catch (e) {}
        root.classList.remove('auth-locked');
        gate.classList.add('is-leaving');
        window.setTimeout(function () {
          if (gate && gate.parentNode) gate.parentNode.removeChild(gate);
          gate = null;
        }, 560);
      });
    });

    window.setTimeout(function () {
      try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
    }, 100);
  }

  function init() {
    if (unlocked) {
      root.classList.remove('auth-locked');
      return;
    }
    buildGate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
