/* 顶部导航中尚未开放的栏目：活动记录 / 公告中心 / 江湖相册 / 攻略库
   点击后在页面中央显示占位文案，顶部导航保持可用。 */
(function () {
  'use strict';

  var page = document.querySelector('.page');
  var nav = document.querySelector('.primary-nav');
  if (!page || !nav) return;

  var triggers = document.querySelectorAll('[data-empty]');
  if (!triggers.length) return;

  var holder = document.createElement('section');
  holder.className = 'nav-placeholder';
  holder.id = 'nav-placeholder';
  holder.hidden = true;
  holder.setAttribute('aria-live', 'polite');

  var card = document.createElement('div');
  card.className = 'panel nav-placeholder__card';
  card.innerHTML =
    '<svg class="corner corner--tl" aria-hidden="true"><use href="#ornament-corner"></use></svg>' +
    '<svg class="corner corner--tr" aria-hidden="true"><use href="#ornament-corner"></use></svg>' +
    '<svg class="corner corner--bl" aria-hidden="true"><use href="#ornament-corner"></use></svg>' +
    '<svg class="corner corner--br" aria-hidden="true"><use href="#ornament-corner"></use></svg>';

  var eyebrow = document.createElement('p');
  eyebrow.className = 'nav-placeholder__eyebrow';

  var rule = document.createElement('div');
  rule.className = 'nav-placeholder__rule';
  rule.setAttribute('aria-hidden', 'true');
  rule.innerHTML = '<span></span><i></i><span></span>';

  var text = document.createElement('p');
  text.className = 'nav-placeholder__text';
  text.textContent = '目前还没有哦QWQ';

  card.appendChild(eyebrow);
  card.appendChild(rule);
  card.appendChild(text);
  holder.appendChild(card);

  var main = page.querySelector('main');
  page.insertBefore(holder, main || null);

  var initialActive = nav.querySelector('.nav-link.is-active');

  function setActive(clicked, label) {
    var links = nav.querySelectorAll('.nav-link');
    for (var i = 0; i < links.length; i++) {
      links[i].classList.remove('is-active');
      links[i].removeAttribute('aria-current');
    }
    var active = clicked;
    // 非导航栏的入口（如首页的「更多」和公告条目）对应到同名导航栏目
    if (active && !active.classList.contains('nav-link')) {
      active = null;
      for (var k = 0; k < links.length; k++) {
        if (links[k].classList.contains('nav-link') && links[k].getAttribute('data-empty') === label) {
          active = links[k];
          break;
        }
      }
    }
    if (!active) active = initialActive;
    if (active) {
      active.classList.add('is-active');
      active.setAttribute('aria-current', 'page');
    }
  }

  function show(label, clicked) {
    eyebrow.textContent = label;
    holder.hidden = false;
    page.classList.add('is-placeholder');
    setActive(clicked, label);
    window.scrollTo(0, 0);
  }

  function hide() {
    if (!page.classList.contains('is-placeholder')) return;
    holder.hidden = true;
    page.classList.remove('is-placeholder');
    setActive(null);
  }

  // 四个空栏目：拦截默认跳转，改为显示占位页
  for (var i = 0; i < triggers.length; i++) {
    (function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        show(link.getAttribute('data-empty'), link);
      });
    })(triggers[i]);
  }

  // 如果占位页打开时又点了 首页 / 成员档案 等真实链接：
  // 同页锚点（如首页的 #top）直接收回占位页；其他页面照常跳转。
  var normalLinks = nav.querySelectorAll('.nav-link:not([data-empty])');
  for (var j = 0; j < normalLinks.length; j++) {
    (function (link) {
      link.addEventListener('click', function (event) {
        if (!page.classList.contains('is-placeholder')) return;
        var href = link.getAttribute('href') || '';
        if (href.charAt(0) === '#') {
          event.preventDefault();
          hide();
          if (href.length > 1) {
            var target = document.querySelector(href);
            if (target) target.scrollIntoView({ block: 'start' });
          }
        }
      });
    })(normalLinks[j]);
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && page.classList.contains('is-placeholder')) hide();
  });
})();
