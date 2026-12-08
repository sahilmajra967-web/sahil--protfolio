/* =========================================================
   Portfolio — data-loader.js
   Reads the content saved by the admin panel (localStorage)
   and renders it into the existing portfolio markup.
   No design, theme or animation is changed here.
   ========================================================= */
(function () {
  'use strict';

  var DATA_KEY = 'portfolio_data';
  var MESSAGE_KEY = 'messages';

  var $ = function (selector, root) { return (root || document).querySelector(selector); };
  var $$ = function (selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); };

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  // Keep only simple formatting tags, so admin content is safe to render.
  function sanitizeRich(html) {
    var box = document.createElement('div');
    box.innerHTML = String(html || '');
    $$('*', box).forEach(function (el) {
      if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED)$/.test(el.tagName)) {
        if (el.parentNode) el.parentNode.removeChild(el);
        return;
      }
      if (!/^(B|STRONG|I|EM|BR)$/.test(el.tagName)) {
        var parent = el.parentNode;
        if (!parent) return;
        while (el.firstChild) parent.insertBefore(el.firstChild, el);
        parent.removeChild(el);
        return;
      }
      while (el.attributes.length) el.removeAttribute(el.attributes[0].name);
    });
    return box.innerHTML;
  }

  var data = readJSON(DATA_KEY, null);
  if (data && typeof data !== 'object') data = null;

  // The portfolio's own inline script reads this for the hero typewriter
  // and for the testimonial marquee.
  window.PORTFOLIO_DATA = data;

  /* ---------------------------------------------------------
     Hero + About
     --------------------------------------------------------- */
  function applyHero() {
    var hero = (data && data.hero) || {};
    var heroName = (hero.name && hero.name.trim().toLowerCase() === 'sahil') ? 'SAHIL MAJRA' : (hero.name || '');

    var helloEl = $('.hero .hello');
    if (helloEl && heroName) helloEl.textContent = 'I am ' + heroName;

    var nameEl = $('.hero .l h1');
    if (nameEl && heroName) nameEl.textContent = heroName;

    var brand = $('header > a');
    if (brand && heroName) brand.textContent = heroName;

    var titleEl = $('.hero .r .cr');
    if (titleEl && hero.title) titleEl.textContent = hero.title;

    var photo = $('.hero .ph img');
    if (photo && hero.photo) photo.src = hero.photo;

    if (hero.resume) {
      $$('.res, #about .pill').forEach(function (link) { link.href = hero.resume; });
    }

    // “Hire me” button — only shown when a link is set in the admin panel.
    var right = $('.hero .r');
    if (right) {
      var wrap = $('#hireBtnWrap', right);
      if (hero.hireMe) {
        if (!wrap) {
          wrap = document.createElement('div');
          wrap.className = 'cta';
          wrap.id = 'hireBtnWrap';
          right.appendChild(wrap);
        }
        wrap.innerHTML = '';
        var link = document.createElement('a');
        link.className = 'ghost';
        link.href = hero.hireMe;
        link.textContent = 'Hire me ↗';
        if (/^https?:/i.test(hero.hireMe)) {
          link.target = '_blank';
          link.rel = 'noopener';
        }
        wrap.appendChild(link);
      } else if (wrap) {
        wrap.parentNode.removeChild(wrap);
      }
    }

    var about = $('#about .about p');
    if (about && hero.about) about.innerHTML = sanitizeRich(hero.about);
  }

  /* ---------------------------------------------------------
     Projects
     --------------------------------------------------------- */
  function applyProjects() {
    var rail = $('#rail');
    if (!rail || !data || !Array.isArray(data.projects)) return;

    rail.innerHTML = data.projects.map(function (project, index) {
      var tech = Array.isArray(project.tech) ? project.tech.join(', ') : String(project.tech || '');
      var href = project.liveLink || project.githubLink || '#';
      var thumb = project.thumb || project.title || '';
      var image = project.image
        ? ' style="background-image:url(\'' + String(project.image).replace(/'/g, '%27') + '\');background-size:cover;background-position:center"'
        : '';

      return '<a class="card" href="' + esc(href) + '" target="_blank" rel="noopener" title="' + esc(project.description || '') + '">' +
        '<div class="top"><span class="n">' + String(index + 1).padStart(2, '0') + '</span><span>' + esc(project.category || 'Project') + '</span></div>' +
        '<h3>' + esc(project.title || '') + '</h3>' +
        '<small><b>Technologies used</b>' + esc(tech) + '</small>' +
        '<div class="th t' + ((index % 5) + 1) + '"' + image + '>' + esc(thumb) + '<div class="go">↗</div></div>' +
        '</a>';
    }).join('');
  }

  /* ---------------------------------------------------------
     Skills
     --------------------------------------------------------- */
  function applySkills() {
    var container = $('#skills .ai');
    if (!container || !data || !Array.isArray(data.skills)) return;

    var groups = {};
    var order = [];
    data.skills.forEach(function (skill) {
      var category = skill.category || 'Other';
      if (!groups[category]) {
        groups[category] = [];
        order.push(category);
      }
      groups[category].push(skill);
    });

    container.innerHTML = order.map(function (category) {
      var chips = groups[category].map(function (skill) {
        var icon = skill.icon
          ? (/^fa/.test(skill.icon) ? '<i class="' + esc(skill.icon) + '"></i> ' : esc(skill.icon) + ' ')
          : '';
        return '<i title="' + esc((skill.level || 0) + '%') + '">' + icon + esc(skill.name) + '</i>';
      }).join('');
      return '<div><h3>' + esc(category) + '</h3><div class="chips">' + chips + '</div></div>';
    }).join('');
  }

  /* ---------------------------------------------------------
     Experience / Education timeline
     --------------------------------------------------------- */
  function applyTimeline() {
    if (!data || !Array.isArray(data.timeline)) return;

    ['experience', 'education'].forEach(function (type) {
      var container = document.getElementById(type === 'experience' ? 'e' : 'd');
      if (!container) return;

      var entries = data.timeline.filter(function (item) { return item.type === type; });
      container.innerHTML = entries.map(function (item) {
        var year = esc(item.year || '').replace(/\n/g, '<br>');
        return '<div class="row">' +
          '<div><h3>' + esc(item.title) + (item.org ? '<span>' + esc(item.org) + '</span>' : '') + '</h3>' +
          '<div class="when">' + year + '</div></div>' +
          '<p>' + esc(item.description || '') + '</p>' +
          '</div>';
      }).join('');
    });
  }

  /* ---------------------------------------------------------
     Blogs
     --------------------------------------------------------- */
  function applyBlogs() {
    var container = document.querySelector('#blogs .ai');
    if (!container || !data || !Array.isArray(data.blogs)) return;

    container.innerHTML = data.blogs.map(function (item) {
      var body = String(item.body || '').replace(/\n/g, '&#10;');
      return '<div data-body="' + esc(body) + '">' +
        '<small class="pu">' + esc(item.category || 'Blog') + '</small>' +
        '<h3 style="margin-top:8px">' + esc(item.title) + '</h3>' +
        '<p>' + esc(item.excerpt || '') + '</p>' +
        '<button class="rm" type="button">Read more ↗</button>' +
        '</div>';
    }).join('');
  }

  /* ---------------------------------------------------------
     Services
     --------------------------------------------------------- */
  function applyServices() {
    var container = $('#offer .off');
    if (!container || !data || !Array.isArray(data.services)) return;

    container.innerHTML = data.services.map(function (service, index) {
      var icon = service.icon
        ? (/^fa/.test(service.icon)
          ? '<i class="' + esc(service.icon) + '" style="margin-right:8px"></i>'
          : '<span style="margin-right:6px">' + esc(service.icon) + '</span>')
        : '';
      return '<div class="oc' + (index === 0 ? ' on' : '') + '">' +
        '<h3>' + icon + esc(service.title) + '</h3>' +
        '<p>' + esc(service.description || '') + '</p>' +
        '<div class="ch">⌄</div>' +
        '</div>';
    }).join('');
  }

  /* ---------------------------------------------------------
     Contact details + social links
     --------------------------------------------------------- */
  function applyContact() {
    var settings = (data && data.settings) || {};

    if (settings.email) {
      var mail = $('a[href^="mailto:"]');
      if (mail) {
        mail.textContent = settings.email;
        mail.href = 'mailto:' + settings.email;
      }
    }

    if (settings.location) {
      var location = $('#contact .cols > div > p');
      if (location) location.textContent = settings.location;

      var note = $('#contact .map-note');
      if (note) note.textContent = settings.location;

      var map = $('#contact .map iframe');
      if (map) map.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(settings.location) + '&z=11&output=embed';
    }

    var socialMap = {
      linkedin: /linkedin/i,
      github: /github/i,
      instagram: /instagram/i,
      youtube: /youtube/i,
      facebook: /facebook/i,
      whatsapp: /whatsapp/i
    };

    $$('.soc a, #contact a').forEach(function (link) {
      var text = (link.textContent || '').trim();
      var label = (link.getAttribute('aria-label') || '') + ' ' + text;
      Object.keys(socialMap).forEach(function (key) {
        if (socialMap[key].test(label) && settings[key]) {
          link.href = settings[key];
          link.target = '_blank';
          link.rel = 'noopener';
        }
      });
    });
  }

  /* ---------------------------------------------------------
     SEO + chatbot logo
     --------------------------------------------------------- */
  function setMeta(attribute, name, value) {
    if (!value) return;
    var meta = document.querySelector('meta[' + attribute + '="' + name + '"]');
    if (!meta) return;
    meta.setAttribute(attribute === 'property' ? 'property' : 'name', name);
    meta.setAttribute('content', value);
  }

  function applySeo() {
    var settings = (data && data.settings) || {};
    if (settings.seoTitle) {
      document.title = settings.seoTitle;
      setMeta('property', 'og:title', settings.seoTitle);
      setMeta('name', 'twitter:title', settings.seoTitle);
    }
    if (settings.seoDescription) {
      setMeta('name', 'description', settings.seoDescription);
      setMeta('property', 'og:description', settings.seoDescription);
      setMeta('name', 'twitter:description', settings.seoDescription);
    }
  }

  function applyChatbotLogo() {
    var logo = data && data.settings && data.settings.chatbotLogo;
    if (!logo) return;
    $$('#cfab img, #cbox .chd img').forEach(function (image) { image.src = logo; });
  }

  /* ---------------------------------------------------------
     Contact form -> localStorage "messages"
     --------------------------------------------------------- */
  function showToast(message, isError) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.style.background = isError ? '#7f1d1d' : '';
    toast.style.borderColor = isError ? '#fca5a5' : '';
    toast.classList.add('on');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.classList.remove('on');
      toast.style.background = '';
      toast.style.borderColor = '';
    }, 2800);
  }

  function wireContactForm() {
    if (document.getElementById('contactForm')) return;
    var contact = document.getElementById('contact');
    if (!contact) return;

    var form = document.createElement('form');
    form.id = 'contactForm';
    form.className = 'rv';
    form.setAttribute('novalidate', '');
    form.innerHTML =
      '<input name="name" type="text" placeholder="Your name" autocomplete="name" required>' +
      '<input name="email" type="email" placeholder="Your email" autocomplete="email" required>' +
      '<input class="full" name="subject" type="text" placeholder="Subject (optional)">' +
      '<textarea class="full" name="message" placeholder="Tell me about your project…" required></textarea>' +
      '<button class="full" type="submit">Send Message ↗</button>';

    var heading = contact.querySelector('h2');
    if (heading && heading.nextSibling) contact.insertBefore(form, heading.nextSibling);
    else contact.insertBefore(form, contact.firstChild);

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var name = form.querySelector('[name="name"]').value.trim();
      var email = form.querySelector('[name="email"]').value.trim();
      var subject = form.querySelector('[name="subject"]').value.trim();
      var message = form.querySelector('[name="message"]').value.trim();

      if (!name) return showToast('Please enter your name.', true);
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast('Please enter a valid email address.', true);
      if (!message) return showToast('Please write a short message.', true);

      var messages = readJSON(MESSAGE_KEY, []);
      if (!Array.isArray(messages)) messages = [];
      messages.unshift({
        id: 'msg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name: name,
        email: email,
        subject: subject || 'Portfolio enquiry',
        message: message,
        date: new Date().toISOString(),
        read: false
      });

      try {
        localStorage.setItem(MESSAGE_KEY, JSON.stringify(messages));
      } catch (e) {
        return showToast('Could not send the message. Please try again.', true);
      }

      form.reset();
      showToast('Message sent! I will reply soon.', false);
    });
  }

  /* ---------------------------------------------------------
     Apply everything
     --------------------------------------------------------- */
  function applyAll() {
    applyHero();

    if (data) {
      applyProjects();
      applySkills();
      applyTimeline();
      applyServices();
      applyBlogs();
      applyContact();
      applySeo();
      applyChatbotLogo();
    }

    wireContactForm();
  }

  // This script is placed at the end of the portfolio body, so the DOM is
  // already parsed. Running now keeps the original inline script in sync.
  applyAll();
})();
