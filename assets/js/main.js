(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var body = document.body;

  /* ---------- Titre découpé en lettres ---------- */
  var c = 0;
  document.querySelectorAll('.split-title .line').forEach(function (line) {
    var words = line.textContent.split(' ');
    line.textContent = '';
    words.forEach(function (w, wi) {
      var word = document.createElement('span');
      word.className = 'word';
      Array.from(w).forEach(function (ch) {
        var s = document.createElement('span');
        s.className = 'char';
        s.textContent = ch;
        s.style.setProperty('--c', c++);
        word.appendChild(s);
      });
      line.appendChild(word);
      if (wi < words.length - 1) line.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- Écran d'introduction ---------- */
  function loaded() {
    if (body.classList.contains('is-loaded')) return;
    body.classList.remove('is-loading');
    body.classList.add('is-loaded');
    startCounters();
  }
  if (reduced) { loaded(); }
  else {
    window.addEventListener('load', function () { setTimeout(loaded, 1500); });
    setTimeout(loaded, 3500); // sécurité si une ressource tarde
  }

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav');
  function closeNav() {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Ouvrir le menu');
  }
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeNav); });

  /* ---------- Défilement : en-tête, progression, retour en haut, parallaxe ---------- */
  var header = document.querySelector('.header');
  var progress = document.querySelector('.scroll-progress');
  var toTop = document.querySelector('.to-top');
  var details = document.querySelectorAll('.pole-detail');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 20);
    progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    toTop.classList.toggle('is-visible', y > window.innerHeight * 0.8);
    if (!reduced) {
      details.forEach(function (sec) {
        var r = sec.getBoundingClientRect();
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        sec.style.setProperty('--px', (p * 120).toFixed(1) + 'px');
        var num = sec.querySelector('.pole-detail__num');
        if (num) num.style.transform = 'translateY(' + (p * 40).toFixed(1) + 'px)';
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Apparitions (décalées par groupe) ---------- */
  var variants = {
    '.split > div:first-child': 'from-left',
    '.split > .values, .split > form': 'from-right',
    '.orbit': 'zoom'
  };
  Object.keys(variants).forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) { if (el.classList.contains('reveal')) el.classList.add(variants[sel]); });
  });
  document.querySelectorAll('.poles-grid, .services, .values').forEach(function (group) {
    group.querySelectorAll('.reveal').forEach(function (el, i) { el.style.setProperty('--d', (i % 4) * 0.09 + 's'); });
  });
  var items = document.querySelectorAll('.reveal, .divider');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Compteurs ---------- */
  function startCounters() {
    document.querySelectorAll('[data-count]').forEach(function (el, i) {
      var target = +el.dataset.count;
      if (reduced) { el.textContent = target; return; }
      var start = null, dur = 1400;
      setTimeout(function () {
        requestAnimationFrame(function step(t) {
          if (!start) start = t;
          var k = Math.min((t - start) / dur, 1);
          el.textContent = Math.round(target * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        });
      }, 1300 + i * 150);
    });
  }

  /* ---------- Effets souris (ordinateur uniquement) ---------- */
  if (finePointer && !reduced) {
    body.classList.add('has-pointer');
    var glow = document.querySelector('.cursor-glow');
    var gx = 0, gy = 0, tx = 0, ty = 0;
    window.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function loop() {
      gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12;
      glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px)';
      requestAnimationFrame(loop);
    })();

    // Cartes inclinables en 3D
    document.querySelectorAll('[data-tilt]').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', x * 100 + '%');
        card.style.setProperty('--my', y * 100 + '%');
        card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 10).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 12).toFixed(2) + 'deg) translateY(-6px)';
      });
      card.addEventListener('mouseleave', function () { card.style.transform = ''; });
    });

    // Boutons magnétiques
    document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.25 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.35 + 'px)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    });

    // Parallaxe du logo
    var ring = document.querySelector('[data-parallax]');
    var hero = document.querySelector('.hero');
    hero.addEventListener('mousemove', function (e) {
      var x = e.clientX / window.innerWidth - 0.5, y = e.clientY / window.innerHeight - 0.5;
      ring.style.transform = 'perspective(1000px) rotateY(' + x * 14 + 'deg) rotateX(' + -y * 14 + 'deg) translate(' + x * 20 + 'px,' + y * 20 + 'px)';
    });
    hero.addEventListener('mouseleave', function () { ring.style.transform = ''; });
  }

  /* ---------- Réseau de particules dorées dans l'en-tête ---------- */
  var canvas = document.querySelector('.hero__canvas');
  if (canvas && !reduced) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var pts = [], W, H, mouse = { x: -999, y: -999 }, running = true;
    function resize() {
      W = canvas.offsetWidth; H = canvas.offsetHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, W * H / 16000));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: Math.random() * 1.8 + 0.6 });
      }
    }
    resize();
    window.addEventListener('resize', resize);
    canvas.parentElement.addEventListener('mousemove', function (e) {
      var r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener('mouseleave', function () { mouse.x = mouse.y = -999; });
    new IntersectionObserver(function (en) { running = en[0].isIntersecting; if (running) requestAnimationFrame(draw); }).observe(canvas);
    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        var dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 140) { p.x += (p.x - mouse.x) / dm * 0.8; p.y += (p.y - mouse.y) / dm * 0.8; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(228,193,112,.75)'; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 130) {
            ctx.strokeStyle = 'rgba(201,162,78,' + (0.22 * (1 - d / 130)).toFixed(3) + ')';
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
      }
      requestAnimationFrame(draw);
    }
  }

  /* ---------- Retour tout en haut (l'en-tête est fixe, l'ancre seule ne défile pas) ---------- */
  document.querySelectorAll('a[href="#top"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', location.pathname);
    });
  });

  /* ---------- Année ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- Formulaire : ouverture de la messagerie ---------- */
  var form = document.getElementById('contact-form');
  var note = document.getElementById('form-note');
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var ok = true;
    ['nom', 'email', 'message'].forEach(function (n) {
      var f = form.elements[n];
      var bad = !f.value.trim() || (n === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
      f.classList.toggle('is-invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) { note.textContent = 'Merci de renseigner votre nom, un e-mail valide et votre message.'; return; }
    var d = form.elements;
    var subject = 'Demande de contact – ' + d.pole.value;
    var bodyTxt =
      'Nom : ' + d.nom.value + '\n' +
      'E-mail : ' + d.email.value + '\n' +
      (d.tel.value ? 'Téléphone : ' + d.tel.value + '\n' : '') +
      'Pôle : ' + d.pole.value + '\n\n' + d.message.value;
    window.location.href = 'mailto:Valoremgroup.ci@gmail.com?subject=' +
      encodeURIComponent(subject) + '&body=' + encodeURIComponent(bodyTxt);
    note.textContent = 'Merci ! Votre messagerie va s\'ouvrir pour finaliser l\'envoi.';
  });
})();
