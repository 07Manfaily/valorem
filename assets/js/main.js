(function () {
  'use strict';

  // Menu mobile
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

  // En-tête au défilement
  var header = document.querySelector('.header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 20); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Apparition des éléments
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Année
  document.getElementById('year').textContent = new Date().getFullYear();

  // Formulaire : ouverture de la messagerie avec le message pré-rempli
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
    var body =
      'Nom : ' + d.nom.value + '\n' +
      'E-mail : ' + d.email.value + '\n' +
      (d.tel.value ? 'Téléphone : ' + d.tel.value + '\n' : '') +
      'Pôle : ' + d.pole.value + '\n\n' + d.message.value;
    window.location.href = 'mailto:Valoremgroup.ci@gmail.com?subject=' +
      encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    note.textContent = 'Merci ! Votre messagerie va s\'ouvrir pour finaliser l\'envoi.';
  });
})();
