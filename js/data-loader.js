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

    var resumeLink = hero.resume === 'assets/Sahil_Majra_Resume.pdf' ? 'resume.html' : hero.resume;
    if (resumeLink) {
      $$('.res, #about .pill').forEach(function (link) {
        link.href = resumeLink;
        link.removeAttribute('download');
      });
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
  function projectLink(value, placeholderName) {
    var v = String(value || '').trim();
    if (!v || v === '#' || /^YOUR_/i.test(v)) {
      return '<a class="pill" href="#" data-ph="' + esc(v || placeholderName) + '" title="Link add karna hai (Admin > Projects)">';
    }
    var target = /^https?:\/\//i.test(v) ? ' target="_blank" rel="noopener"' : '';
    return '<a class="pill" href="' + esc(v) + '"' + target + '>';
  }

  function applyProjects() {
    var rail = $('#rail');
    if (!rail || !data || !Array.isArray(data.projects)) return;

    rail.innerHTML = data.projects.map(function (project, index) {
      var tech = Array.isArray(project.tech) ? project.tech.join(', ') : String(project.tech || '');
      var thumb = project.thumb || project.title || '';
      var image = project.image
        ? ' style="background-image:url(\'' + String(project.image).replace(/'/g, '%27') + '\');background-size:cover;background-position:center"'
        : '';

      return '<div class="card">' +
        '<div class="top"><span class="n">' + String(index + 1).padStart(2, '0') + '</span><span>' + esc(project.category || 'Project') + '</span></div>' +
        '<h3>' + esc(project.title || '') + '</h3>' +
        (project.description ? '<p class="pdesc">' + esc(project.description) + '</p>' : '') +
        '<small><b>Technologies used</b>' + esc(tech) + '</small>' +
        '<div class="btns">' + projectLink(project.liveLink, 'YOUR_LIVE_LINK') + 'Live \u2197</a>' + projectLink(project.githubLink, 'YOUR_GITHUB_LINK') + 'GitHub \u2197</a></div>' +
        '<div class="th t' + ((index % 4) + 1) + '"' + image + '>' + esc(thumb) + '<div class="go">\u2197</div></div>' +
        '</div>';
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
     Blogs (home page: 3 newest posts + View All button)
     --------------------------------------------------------- */
  var BLOG_SAMPLES = [
    {
      id: 'bl_sample_1', category: 'AI Tools', title: 'AI Tools I Learned in Class',
      date: '2026-01-15',
      excerpt: 'A simple guide to the AI tools I explored for chat, video, music and voice.',
      body: 'In my AI Tools class I keep a notes file and add every new tool we learn. So far I have explored tools for chatting and research like ChatGPT, Gemini and Claude, tools for building like Google AI Studio and OpenCode, and creative tools for video, music and voice such as Google Flow, Kling AI, PixVerse, Suno AI and ElevenLabs.\n\nWhat I like most is that each tool solves a different problem. Some help me write and think, some help me design, and some let me create videos or songs without a big team.\n\nMy tip for beginners: pick one tool, try a small project, and write down what worked. That is exactly how my class notes grew.',
      image: ''
    },
    {
      id: 'bl_sample_2', category: 'Web Development', title: 'Building a Gym Website with OpenCode',
      date: '2026-01-10',
      excerpt: 'How I built a gym website with HTML, CSS and JavaScript inside VS Code.',
      body: 'I built a gym website using HTML, CSS and JavaScript. I worked inside VS Code and used OpenCode with the free Nemotron 3 Ultra model to help me write and fix the code.\n\nI started with a simple layout and then improved the design step by step, checking the result in the browser after every change.\n\nThe biggest lesson was to give the AI clear, small instructions instead of one huge request. Small steps made the code easier to understand and easier to fix.',
      image: ''
    },
    {
      id: 'bl_sample_3', category: 'Game', title: 'Making Turbo Race on ai.studio',
      date: '2026-01-05',
      excerpt: 'My experience creating a bike and car racing game using Google AI Studio.',
      body: 'Turbo Race is a bike and car racing game that I made on Google AI Studio. I described the game idea in simple words and improved it with follow-up prompts.\n\nYou can play it from the Projects section of this portfolio. I am still learning, so I keep testing the game and noting what to improve next.\n\nMaking a game taught me that good prompts need details, like how the controls work, how fast things move and how the game should look.',
      image: ''
    }
  ];

  function normalizeBlog(item) {
    return {
      id: String(item.id || ''),
      slug: String(item.slug || ''),
      category: String(item.category || 'Blog'),
      title: String(item.title || 'Untitled'),
      excerpt: String(item.excerpt || ''),
      body: String(item.body || item.content || ''),
      date: String(item.date || item.createdAt || ''),
      readTime: String(item.readTime || ''),
      agentGenerated: !!item.agentGenerated,
      image: String(item.image || item.coverImage || '')
    };
  }

  function slugify(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  /* Same blog, different source = same slug (id can differ, e.g. "bl1"
     in admin storage vs "bl_sample_1" in data/blogs.json). Later entries
     win, so admin-edited local copies override file copies. */
  function blogKey(blog) {
    var slug = String((blog && blog.slug) || '').trim().toLowerCase() || slugify(blog && blog.title);
    return slug || ('id:' + String((blog && blog.id) || ''));
  }

  function mergeBlogs(fileBlogs, localBlogs) {
    var byKey = {}, order = [];
    [].concat(fileBlogs || [], localBlogs || []).forEach(function (blog) {
      if (!blog) return;
      var key = blogKey(blog);
      if (!byKey[key]) order.push(key);
      byKey[key] = blog;
    });
    return order.map(function (key) { return byKey[key]; });
  }

  function fetchAutoBlogs(urls) {
    urls = urls || ['data/blogs.json', '../data/blogs.json'];
    if (!urls.length) return Promise.resolve([]);
    return Promise.resolve().then(function () { return fetch(urls[0], { cache: 'no-store' }); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.status);
        return res.json();
      })
      .then(function (list) {
        if (!Array.isArray(list)) return [];
        return list.map(normalizeBlog);
      })
      .catch(function () { return fetchAutoBlogs(urls.slice(1)); });
  }

  function applyBlogs() {
    var container = document.querySelector('#blogs .ai');
    if (!container) return;

    var localBlogs = (data && Array.isArray(data.blogs) ? data.blogs : []).map(normalizeBlog);

    fetchAutoBlogs().then(function (autoBlogs) {
      var all = mergeBlogs(autoBlogs, localBlogs);
      if (!all.length) all = BLOG_SAMPLES;

      all.sort(function (a, b) {
        return new Date(b.date || 0) - new Date(a.date || 0);
      });

      var latest = all.slice(0, 3);

      var html = latest.map(function (item) {
        var img = item.image
          ? '<div class="cover" style="background-image:url(\'' + esc(item.image).replace(/'/g, '%27') + '\');background-size:cover;background-position:center"><img src="' + esc(item.image) + '" alt="' + esc(item.title) + '" style="width:100%;height:100%;object-fit:cover;display:block"></div>'
          : '<div class="cover">' + esc((item.category || 'BLOG').slice(0, 1)) + '</div>';
        var date = item.date ? new Date(item.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
        return '<div data-body="' + esc(item.body.replace(/\n/g, '&#10;')) + '">' +
          img +
          '<small class="pu">' + esc(item.category) + '</small>' +
          (date ? '<div class="meta" style="font-size:.72rem;color:var(--mut);margin:6px 0 8px">' + esc(date) + '</div>' : '') +
          '<h3 style="margin-top:8px"><a href="post.html?id=' + esc(item.id) + '" style="color:inherit">' + esc(item.title) + '</a></h3>' +
          '<p>' + esc(item.excerpt) + '</p>' +
          '<a href="post.html?id=' + esc(item.id) + '" style="color:var(--pu);font-weight:700;font-size:.8rem">Read more ↗</a>' +
          '</div>';
      }).join('');

      html += '<div style="grid-column:1/-1;text-align:center;margin-top:22px"><a href="blog.html" class="pill">View All Posts ↗</a></div>';
      container.innerHTML = html;
    });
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
      var matchedKey = null;
      Object.keys(socialMap).forEach(function (key) {
        if (socialMap[key].test(label)) matchedKey = key;
      });
      if (matchedKey && settings[matchedKey]) {
        link.href = settings[matchedKey];
        link.target = '_blank';
        link.rel = 'noopener';
      } else if (matchedKey && link.getAttribute('href') === '#') {
        // Placeholder link with no real URL set in admin — hide it
        // instead of showing a dead link that jumps to the top.
        link.style.display = 'none';
      }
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

  // Formspree endpoint - Sahil: apni form ID daalo (README > Contact form setup).
  // Placeholder rehne par email nahi bhejega; visitor ko seedha email karne ko
  // kaha jayega aur message is browser me backup ke roop me save hoga.
  var FORMSPREE_ENDPOINT = 'https://formspree.io/f/YOUR_FORMSPREE_ID';

  function wireContactForm() {
    if (document.getElementById('contactForm')) return;
    var contact = document.getElementById('contact');
    if (!contact) return;

    var form = document.createElement('form');
    form.id = 'contactForm';
    form.className = 'rv';
    form.setAttribute('novalidate', '');
    form.setAttribute('method', 'POST');
    form.setAttribute('action', FORMSPREE_ENDPOINT);
    form.innerHTML =
      '<input name="name" type="text" placeholder="Your name" autocomplete="name" required>' +
      '<input name="email" type="email" placeholder="Your email" autocomplete="email" required>' +
      '<input class="full" name="subject" type="text" placeholder="Subject (optional)">' +
      '<textarea class="full" name="message" placeholder="Tell me about your project…" required></textarea>' +
      '<button class="full" type="submit">Send Message ↗</button>';

    var layout = document.createElement('div');
    layout.className = 'contact-layout';

    var settings = (data && data.settings) || {};
    var email = settings.email || 'sahilmajra967@gmail.com';
    var location = settings.location || 'Kaithal, Haryana, India';
    var side = document.createElement('aside');
    side.className = 'contact-side';
    side.innerHTML =
      '<h3>Direct Contact</h3>' +
      '<p>Email or call me directly for a quick response.</p>' +
      '<a href="mailto:' + esc(email) + '">' + esc(email) + '</a>' +
      (settings.phone ? '<a href="tel:' + esc(String(settings.phone).replace(/[^\d+]/g, '')) + '">' + esc(settings.phone) + '</a>' : '') +
      (settings.whatsapp ? '<a href="' + esc(settings.whatsapp) + '" target="_blank" rel="noopener">WhatsApp ↗</a>' : '') +
      '<span>' + esc(location) + '</span>';

    layout.appendChild(form);
    layout.appendChild(side);

    var heading = contact.querySelector('h2');
    if (heading && heading.nextSibling) contact.insertBefore(layout, heading.nextSibling);
    else contact.insertBefore(layout, contact.firstChild);

    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var name = form.querySelector('[name="name"]').value.trim();
      var email = form.querySelector('[name="email"]').value.trim();
      var subject = form.querySelector('[name="subject"]').value.trim();
      var message = form.querySelector('[name="message"]').value.trim();

      if (!name) return showToast('Please enter your name.', true);
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast('Please enter a valid email address.', true);
      if (!message) return showToast('Please write a short message.', true);

      var saveLocal = function () {
        var messages = readJSON(MESSAGE_KEY, []);
        if (!Array.isArray(messages)) messages = [];
        messages.unshift({
          id: 'msg_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          name: name, email: email, subject: subject || 'Portfolio enquiry',
          message: message, date: new Date().toISOString(), read: false
        });
        try { localStorage.setItem(MESSAGE_KEY, JSON.stringify(messages)); } catch (e) { /* local copy is only a backup */ }
      };

      var sendBtn = form.querySelector('[type="submit"]');
      var finish = function (okText, errText) {
        if (sendBtn) { sendBtn.disabled = false; sendBtn.textContent = 'Send Message \u2197'; }
        saveLocal();
        if (okText) { form.reset(); showToast(okText, false); }
        else showToast(errText, true);
      };

      if (/YOUR_FORMSPREE_ID/i.test(FORMSPREE_ENDPOINT)) {
        return finish(null, 'Form abhi setup nahi hai - seedha email karo: sahilmajra967@gmail.com');
      }

      if (sendBtn) { sendBtn.disabled = true; sendBtn.textContent = 'Sending\u2026'; }
      Promise.resolve()
        .then(function () {
          return fetch(FORMSPREE_ENDPOINT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ name: name, email: email, subject: subject || 'Portfolio enquiry', message: message })
          });
        })
        .then(function (res) {
          if (res.ok) finish('Message sent! I will reply soon.', null);
          else finish(null, 'Message nahi gaya. Dobara try karo ya seedha email karo: sahilmajra967@gmail.com');
        })
        .catch(function () {
          finish(null, 'Message nahi gaya. Internet check karke dobara try karo, ya seedha email karo: sahilmajra967@gmail.com');
        });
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
      applySeo();
      applyChatbotLogo();
    }

    // Blogs come from data/blogs.json too, so they must load even when
    // this visitor has no admin data in localStorage.
    applyBlogs();

    // Hide placeholder social links (href="#") with no real URL set,
    // also for visitors who never opened the admin panel.
    applyContact();

    wireContactForm();
  }

  // This script is placed at the end of the portfolio body, so the DOM is
  // already parsed. Running now keeps the original inline script in sync.
  applyAll();
})();
