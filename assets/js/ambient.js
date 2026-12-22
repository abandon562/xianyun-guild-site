/* 背景氛围层：墨色落花、白色归雁，以及轻微景深视差。 */
(function () {
  'use strict';

  var backdrop = document.querySelector('.backdrop');
  if (!backdrop) return;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  // 页面用 CSS zoom 以 90% 显示，动态层的位移距离按真实舞台宽度换算。
  function currentZoom() {
    var page = document.querySelector('.page');
    if (!page || !window.getComputedStyle) return 1;
    var value = parseFloat(window.getComputedStyle(page).zoom);
    if (!isFinite(value) || value <= 0) return 1;
    if (value > 10) value = value / 100;
    return value;
  }
  var zoom = currentZoom();
  var stageWidth = window.innerWidth / zoom;
  function stagePx(percent) { return num(percent / 100 * stageWidth, 2) + 'px'; }

  /* 固定种子的随机数，保证每次刷新花瓣的分布、颜色都稳定，不会闪烁重排。 */
  function seededRandom(seed) {
    return function () {
      seed |= 0;
      seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  var rand = seededRandom(20261222);
  function range(min, max) { return min + (max - min) * rand(); }
  function num(value, digits) { return Number(value).toFixed(digits === undefined ? 2 : digits); }

  /* ---------- 墨色主题：二十片落花，四片近景虚焦花瓣 ---------- */
  var petalLayer = document.getElementById('petals');
  if (petalLayer) {
    var palettes = [
      ['#f8ddd1', '#eab3a9', '#ad6670'],
      ['#f9e7bf', '#e3bd80', '#ae7b45'],
      ['#fff2e8', '#efc7bc', '#b97f89'],
      ['#f8d2cc', '#dd9aa0', '#965661']
    ];
    var fragment = document.createDocumentFragment();

    for (var i = 0; i < 20; i++) {
      var near = i < 4;
      var width = near ? range(19, 30) : range(7.5, 15.5);
      var height = Math.round(width * range(.54, .68) * 10) / 10;
      var palette = palettes[Math.floor(rand() * palettes.length)];
      var duration = near ? range(13, 19) : range(13, 24);
      var drift = range(-11, 8);
      var sway = range(-4.2, 4.2);
      var direction = rand() > .5 ? 1 : -1;
      var r1 = direction * range(45, 160);
      var r2 = direction * range(190, 330);
      var r3 = direction * range(390, 590);
      var r4 = direction * range(660, 900);
      var petal = document.createElement('i');
      var vars = {
        '--left': num(range(2, 98), 1) + '%',
        '--w': num(width, 1) + 'px',
        '--h': height + 'px',
        '--p1': palette[0],
        '--p2': palette[1],
        '--p3': palette[2],
        '--dur': num(duration, 1) + 's',
        '--delay': '-' + num(range(0, duration), 1) + 's',
        '--peak': num(near ? range(.68, .9) : range(.62, .93), 2),
        '--blur': num(near ? range(1.1, 2.7) : range(0, .35), 2) + 'px',
        '--dx1': stagePx(drift * .16 + sway),
        '--dx2': stagePx(drift * .42 - sway * .55),
        '--dx3': stagePx(drift * .72 + sway * .35),
        '--dx4': stagePx(drift),
        '--r1': num(r1, 0) + 'deg',
        '--r2': num(r2, 0) + 'deg',
        '--r3': num(r3, 0) + 'deg',
        '--r4': num(r4, 0) + 'deg'
      };
      for (var key in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, key)) petal.style.setProperty(key, vars[key]);
      }
      if (near) petal.className = 'is-near';
      fragment.appendChild(petal);
    }
    petalLayer.appendChild(fragment);
  }

  /* ---------- 白色主题：两群归雁，一近一远；人字队形 + 振翅 ---------- */
  var geeseLayer = document.getElementById('geese');
  if (geeseLayer) {
    var gooseSVG = [
      '<svg viewBox="0 0 80 42" aria-hidden="true" focusable="false">',
      '  <path d="M36 24C28 17 16 8 2 4c8 8 18 16 30 22 2 1 4 1 6-2Z" fill="currentColor"/>',
      '  <path d="M41 24C49 16 60 8 77 3 68 12 58 20 46 26c-3 1-5 1-7-2Z" fill="currentColor"/>',
      '  <path d="M30 26c6-3 13-3 19-1l10 0 10-5 6-1-5 5-8 5c-6 3-13 3-19 2l-9 1-11 2-9-1 10-4-5-1 10-1Z" fill="currentColor"/>',
      '  <circle cx="74.6" cy="20.2" r="1.1" fill="currentColor"/>',
      '</svg>'
    ].join('');

    var flocks = [
      {
        top: 'clamp(142px, 16.8vh, 185px)',
        duration: 52, delay: -26, climb: '-4vh',
        opacity: .68, blur: 0,
        geese: [
          { x: 265, y: 4,  w: 72, o: 1,   flap: 1.52, fd: -.10 },
          { x: 194, y: 32, w: 56, o: .93, flap: 1.66, fd: -.42 },
          { x: 344, y: 35, w: 53, o: .92, flap: 1.48, fd: -.24 },
          { x: 132, y: 64, w: 45, o: .88, flap: 1.74, fd: -.64 },
          { x: 414, y: 68, w: 43, o: .86, flap: 1.61, fd: -.48 },
          { x: 76,  y: 97, w: 36, o: .82, flap: 1.8,  fd: -.76 },
          { x: 474, y: 104,w: 34, o: .81, flap: 1.55, fd: -.29 },
          { x: 24,  y: 130,w: 29, o: .72, flap: 1.88, fd: -.86 },
          { x: 528, y: 138,w: 28, o: .72, flap: 1.69, fd: -.57 }
        ]
      },
      {
        top: 'clamp(92px, 10.2vh, 118px)',
        duration: 69, delay: -44, climb: '2.2vh',
        opacity: .34, blur: .7,
        geese: [
          { x: 294, y: 6,  w: 40, o: 1,   flap: 1.44, fd: -.22 },
          { x: 251, y: 28, w: 32, o: .9,  flap: 1.58, fd: -.48 },
          { x: 344, y: 31, w: 30, o: .88, flap: 1.46, fd: -.33 },
          { x: 208, y: 52, w: 26, o: .8,  flap: 1.64, fd: -.69 },
          { x: 382, y: 57, w: 25, o: .8,  flap: 1.52, fd: -.51 },
          { x: 166, y: 77, w: 21, o: .7,  flap: 1.7,  fd: -.78 }
        ]
      }
    ];

    var geeseFragment = document.createDocumentFragment();
    flocks.forEach(function (flock) {
      var flockEl = document.createElement('div');
      flockEl.className = 'geese__flock';
      flockEl.style.setProperty('--top', flock.top);
      flockEl.style.setProperty('--dur', flock.duration + 's');
      flockEl.style.setProperty('--delay', flock.delay + 's');
      flockEl.style.setProperty('--climb', flock.climb);
      flockEl.style.setProperty('--opacity', flock.opacity);
      flockEl.style.setProperty('--flock-blur', flock.blur + 'px');
      flock.geese.forEach(function (g, index) {
        var goose = document.createElement('span');
        goose.className = 'goose';
        goose.style.setProperty('--gx', g.x + 'px');
        goose.style.setProperty('--gy', g.y + 'px');
        goose.style.setProperty('--gw', g.w + 'px');
        goose.style.setProperty('--go', g.o);
        goose.style.setProperty('--flap', g.flap + 's');
        goose.style.setProperty('--fdelay', g.fd + 's');
        goose.style.setProperty('--gblur', (index > 3 && flock.opacity > .5 ? .15 : 0) + 'px');
        goose.innerHTML = gooseSVG;
        flockEl.appendChild(goose);
      });
      geeseFragment.appendChild(flockEl);
    });
    geeseLayer.appendChild(geeseFragment);
  }

  /* ---------- 景深视差：鼠标在页面上移动时，远层与近层以不同幅度错位 ---------- */
  if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    var targetX = 0, targetY = 0, currentX = 0, currentY = 0, frame = 0;

    function parallaxTick() {
      currentX += (targetX - currentX) * .075;
      currentY += (targetY - currentY) * .075;
      backdrop.style.setProperty('--par-far-x', (-currentX * 12).toFixed(2) + 'px');
      backdrop.style.setProperty('--par-far-y', (-currentY * 8.5).toFixed(2) + 'px');
      backdrop.style.setProperty('--par-haze-x', (-currentX * 18).toFixed(2) + 'px');
      backdrop.style.setProperty('--par-haze-y', (-currentY * 12).toFixed(2) + 'px');
      backdrop.style.setProperty('--par-near-x', (-currentX * 25).toFixed(2) + 'px');
      backdrop.style.setProperty('--par-near-y', (-currentY * 17).toFixed(2) + 'px');
      backdrop.style.setProperty('--par-fore-x', (-currentX * 34).toFixed(2) + 'px');
      backdrop.style.setProperty('--par-fore-y', (-currentY * 22).toFixed(2) + 'px');
      if (Math.abs(targetX - currentX) > .001 || Math.abs(targetY - currentY) > .001) {
        frame = window.requestAnimationFrame(parallaxTick);
      } else {
        frame = 0;
      }
    }

    window.addEventListener('pointermove', function (event) {
      targetX = (event.clientX / window.innerWidth - .5) * 2;
      targetY = (event.clientY / window.innerHeight - .5) * 2;
      if (!frame) frame = window.requestAnimationFrame(parallaxTick);
    }, { passive: true });

    document.documentElement.addEventListener('mouseleave', function () {
      targetX = 0;
      targetY = 0;
      if (!frame) frame = window.requestAnimationFrame(parallaxTick);
    });
  }
})();
