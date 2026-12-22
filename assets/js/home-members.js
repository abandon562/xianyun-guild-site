/* 首页「成员图鉴」：从 12 位同门中随机抽取 4 位展示，并定时轮换。
   悬停、键盘聚焦该区域或切到后台时暂停；减少动态效果偏好下不自动轮换。 */
(function () {
  'use strict';

  var list = window.XIANYUN_MEMBERS || [];
  var grid = document.getElementById('member-grid');
  if (!grid || !list.length) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = document.querySelector('.page');
  var INTERVAL = 9000;
  var FADE = 320;
  var timer = null;
  var swapping = false;
  var currentSignature = '';
  var SHOW_COUNT = Math.min(4, list.length);

  function shuffle(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function signatureOf(members) {
    return members.map(function (member) { return member.number; }).sort(function (a, b) { return a - b; }).join(',');
  }

  function nextFour() {
    var picked = shuffle(list).slice(0, SHOW_COUNT);
    // 避免轮换到和上一批完全相同的四个人
    for (var tries = 0; tries < 8 && signatureOf(picked) === currentSignature; tries++) {
      picked = shuffle(list).slice(0, SHOW_COUNT);
    }
    return picked;
  }

  function makeCard(member, index) {
    var card = document.createElement('a');
    card.className = 'member-card member-card--real member-card--dynamic is-entering';
    card.href = 'member.html?id=' + member.number;
    card.setAttribute('aria-label', '查看' + member.name + '的成员档案');
    card.style.setProperty('--card-delay', (index * 65) + 'ms');

    var img = document.createElement('img');
    img.className = 'member-card__img';
    img.src = member.avatar;
    img.alt = member.name + '角色留影';
    img.width = 480;
    img.height = 650;
    img.decoding = 'async';
    card.appendChild(img);

    var shade = document.createElement('span');
    shade.className = 'member-card__shade';
    shade.setAttribute('aria-hidden', 'true');
    card.appendChild(shade);

    var frame = document.createElement('span');
    frame.className = 'member-frame';
    frame.setAttribute('aria-hidden', 'true');
    card.appendChild(frame);

    var info = document.createElement('div');
    info.className = 'member-info';

    var name = document.createElement('h3');
    name.className = 'member-name';
    name.textContent = member.name;

    var role = document.createElement('p');
    role.className = 'member-role member-role--truncate';
    role.textContent = '成员 · ' + member.school;
    role.title = member.school;

    info.appendChild(name);
    info.appendChild(role);
    card.appendChild(info);
    return card;
  }

  function paint(members) {
    var fragment = document.createDocumentFragment();
    members.forEach(function (member, index) {
      fragment.appendChild(makeCard(member, index));
    });
    grid.textContent = '';
    grid.appendChild(fragment);
    currentSignature = signatureOf(members);
  }

  function rotate() {
    if (swapping || document.hidden) return;
    if (page && page.classList.contains('is-placeholder')) return;
    if (grid.matches && grid.matches(':hover')) return;

    var next = nextFour();
    swapping = true;
    grid.classList.add('is-swapping');
    window.setTimeout(function () {
      paint(next);
      // 下一帧去掉 is-swapping，让新一批卡片开始入场
      window.requestAnimationFrame(function () {
        grid.classList.remove('is-swapping');
        swapping = false;
      });
    }, reduceMotion ? 0 : FADE);
  }

  function startTimer() {
    if (reduceMotion || timer) return;
    if (grid.matches && grid.matches(':hover')) return;
    if (page && page.classList.contains('is-placeholder')) return;
    timer = window.setInterval(rotate, INTERVAL);
  }

  function stopTimer() {
    if (!timer) return;
    window.clearInterval(timer);
    timer = null;
  }

  paint(nextFour());
  startTimer();

  grid.addEventListener('mouseenter', stopTimer);
  grid.addEventListener('mouseleave', startTimer);
  grid.addEventListener('focusin', stopTimer);
  grid.addEventListener('focusout', function (event) {
    if (!event.relatedTarget || !grid.contains(event.relatedTarget)) startTimer();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopTimer();
    else startTimer();
  });
})();
