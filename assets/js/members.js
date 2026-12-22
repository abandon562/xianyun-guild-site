/* 成员档案总览：按 members-data.js 渲染 12 位同门的图鉴卡片。 */
(function () {
  'use strict';

  var list = window.XIANYUN_MEMBERS || [];
  var grid = document.getElementById('roster-grid');
  if (!grid || !list.length) return;

  function pad(value) {
    return value < 10 ? '0' + value : String(value);
  }

  var fragment = document.createDocumentFragment();
  var photoTotal = 0;

  list.forEach(function (member) {
    var card = document.createElement('a');
    card.className = 'roster-card';
    card.href = 'member.html?id=' + member.number;
    card.setAttribute('aria-label', '查看' + member.name + '的成员档案');

    var img = document.createElement('img');
    img.className = 'roster-card__img';
    img.src = member.avatar;
    img.alt = member.name + '角色留影';
    img.width = 480;
    img.height = 650;
    img.decoding = 'async';
    if (member.number > 6) img.loading = 'lazy';
    card.appendChild(img);

    var shade = document.createElement('span');
    shade.className = 'roster-card__shade';
    shade.setAttribute('aria-hidden', 'true');
    card.appendChild(shade);

    var frame = document.createElement('span');
    frame.className = 'member-frame';
    frame.setAttribute('aria-hidden', 'true');
    card.appendChild(frame);

    var badge = document.createElement('span');
    badge.className = 'roster-badge';
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = '闲云社';
    card.appendChild(badge);

    var number = document.createElement('span');
    number.className = 'roster-no';
    number.setAttribute('aria-hidden', 'true');
    number.appendChild(document.createTextNode('NO.'));
    var strong = document.createElement('b');
    strong.textContent = pad(member.number);
    number.appendChild(strong);
    card.appendChild(number);

    var info = document.createElement('div');
    info.className = 'roster-info';

    var name = document.createElement('h2');
    name.className = 'roster-name';
    name.textContent = member.name;

    var role = document.createElement('p');
    role.className = 'roster-role';
    role.textContent = '成员 · ' + member.school;
    role.title = member.school;

    info.appendChild(name);
    info.appendChild(role);
    card.appendChild(info);

    fragment.appendChild(card);
    photoTotal += member.photos ? member.photos.length : 0;
  });

  grid.appendChild(fragment);
  var count = document.getElementById('roster-count');
  if (count) count.textContent = String(list.length);
  var photoCount = document.getElementById('photo-count');
  if (photoCount) photoCount.textContent = String(photoTotal);
})();
