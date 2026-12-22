/* 成员档案详情：从 members-data.js 读取成员资料与相册。 */
(function () {
  'use strict';

  var MEMBERS = window.XIANYUN_MEMBERS || [];

  function pad(num, length) {
    var text = String(num);
    while (text.length < length) text = '0' + text;
    return text;
  }
  var CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function cnCount(n) { return n <= 10 ? CN_DIGITS[n] : String(n); }
  function formatDate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value || '');
    return match ? match[1] + '.' + match[2] + '.' + match[3] : value;
  }
  function setText(id, text) {
    var el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  var params = new URLSearchParams(window.location.search);
  var requested = params.get('id');
  function findMember(value) {
    if (!value) return null;
    for (var i = 0; i < MEMBERS.length; i++) {
      if (String(MEMBERS[i].number) === String(value) || MEMBERS[i].name === value) return MEMBERS[i];
    }
    return null;
  }
  var member = findMember(requested) || findMember('4') || MEMBERS[0];
  if (!member) return;

  var numberText = pad(member.number, 3);
  setText('breadcrumb-name', member.name);
  setText('member-name', member.name);
  setText('portrait-number', numberText);
  setText('member-identity-school', member.school);
  setText('meta-school', member.school);
  setText('meta-number', 'No. ' + numberText);
  setText('meta-date', formatDate(member.registered));
  document.title = member.name + ' · 成员档案 | 闲云社';

  var description = document.querySelector('meta[name="description"]');
  if (description) {
    description.setAttribute('content', '闲云社成员档案：' + member.name + '，流派' + member.school + '。' + member.intro + '。');
  }

  /* 头像 / 主立绘 */
  var avatar = document.getElementById('member-avatar');
  if (avatar) {
    avatar.src = member.avatar;
    avatar.alt = member.name + '角色留影';
    avatar.width = 480;
    avatar.height = 650;
  }
  setText('portrait-index', '共 ' + member.photos.length + ' 张留影');

  /* 简介：按句号拆成两行，保留原文，不替成员改字 */
  var quote = document.getElementById('member-quote');
  if (quote) {
    quote.textContent = '';
    var lines = member.intro.split('\n').filter(function (line) { return line.length > 0; });
    if (lines.length === 1) {
      var fullStop = lines[0].indexOf('。');
      if (fullStop >= 0 && fullStop < lines[0].length - 1) {
        lines = [lines[0].slice(0, fullStop + 1), lines[0].slice(fullStop + 1)];
      }
    }
    lines.forEach(function (line) {
      var span = document.createElement('span');
      span.className = 'member-quote__line';
      span.textContent = line;
      quote.appendChild(span);
    });
  }

  /* 标签 */
  var tags = document.getElementById('member-tags');
  if (tags) {
    tags.textContent = '';
    (member.tags || []).forEach(function (tag) {
      var li = document.createElement('li');
      li.textContent = tag;
      tags.appendChild(li);
    });
    if (!member.tags || !member.tags.length) tags.hidden = true;
  }

  /* 相册 */
  var album = document.getElementById('album-columns');
  if (album) {
    album.textContent = '';
    member.photos.forEach(function (photo, index) {
      var button = document.createElement('button');
      button.className = 'album-photo';
      button.type = 'button';
      button.dataset.index = String(index);
      button.setAttribute('aria-label', '查看' + member.name + '的江湖留影 ' + (index + 1));

      var img = document.createElement('img');
      img.src = photo.src;
      img.alt = photo.alt;
      img.loading = 'lazy';
      if (photo.width) img.width = photo.width;
      if (photo.height) img.height = photo.height;

      var zoom = document.createElement('span');
      zoom.className = 'album-photo__zoom';
      zoom.setAttribute('aria-hidden', 'true');
      zoom.textContent = '＋';

      var num = document.createElement('span');
      num.className = 'album-photo__num';
      num.textContent = pad(index + 1, 2);

      button.appendChild(img);
      button.appendChild(zoom);
      button.appendChild(num);
      album.appendChild(button);
    });
  }

  /* ---------- 大图灯箱 ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCaption = document.getElementById('lightbox-caption');
  var lightboxCount = document.getElementById('lightbox-count');
  var closeBtn = document.getElementById('lightbox-close');
  var prevBtn = document.getElementById('lightbox-prev');
  var nextBtn = document.getElementById('lightbox-next');
  var lastFocused = null;
  var current = 0;

  if (lightbox && lightboxImg && album) {
    var total = member.photos.length;

    function renderLightbox() {
      var photo = member.photos[current];
      lightboxImg.src = photo.src;
      lightboxImg.alt = photo.alt;
      lightboxCaption.textContent = member.name + ' · 江湖留影';
      lightboxCount.textContent = pad(current + 1, 2) + ' / ' + pad(total, 2);
    }

    function openLightbox(index, origin) {
      current = (index + total) % total;
      lastFocused = origin || document.activeElement;
      renderLightbox();
      lightbox.hidden = false;
      document.body.classList.add('lightbox-open');
      closeBtn.focus({ preventScroll: true });
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.classList.remove('lightbox-open');
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus({ preventScroll: true });
    }

    function stepLightbox(direction) {
      current = (current + direction + total) % total;
      renderLightbox();
    }

    album.addEventListener('click', function (event) {
      var trigger = event.target.closest ? event.target.closest('.album-photo') : null;
      if (!trigger || !album.contains(trigger)) return;
      openLightbox(Number(trigger.dataset.index) || 0, trigger);
    });

    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', function () { stepLightbox(-1); });
    nextBtn.addEventListener('click', function () { stepLightbox(1); });
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') { event.preventDefault(); closeLightbox(); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); stepLightbox(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); stepLightbox(1); }
    });
  }
})();
