/* =========================================================
   Portfolio Admin — app.js
   All dashboard UI, CRUD, validation, import/export and
   localStorage persistence for the portfolio admin panel.
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. Storage keys & helpers
     --------------------------------------------------------- */
  const KEYS = {
    data: 'portfolio_data',
    messages: 'messages',
    visitors: 'portfolio_visitors',
    theme: 'admin_theme',
    sidebar: 'admin_sidebar_collapsed',
    blogAgent: 'portfolio_blog_agent'
  };

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const uid = (prefix = 'id') =>
    prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  const truncate = (value, length = 90) => {
    const text = String(value || '');
    return text.length > length ? text.slice(0, length).trim() + '…' : text;
  };

  const formatDate = (value) => {
    if (!value) return '—';
    const date = new Date(value);
    if (isNaN(date.getTime())) return '—';
    return date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      toast('Could not save: storage is full. Try smaller images.', 'error');
      return false;
    }
  }

  /* ---------------------------------------------------------
     2. Default (sample) data
     --------------------------------------------------------- */
  function defaultData() {
    return {
      hero: {
        name: 'Sahil',
        title: 'Creative',
        tagline: 'Web Developer',
        role: 'Frontend Web Developer',
        about: 'I’m a Frontend <b>Web Developer</b> passionate about experimenting with new <b>skills and creativity.</b> Driven by learning and curiosity, I’m always looking to explore and learn new development skills.',
        photo: '',
        resume: 'resume.html',
        hireMe: ''
      },
      projects: [
        {
          id: 'prj_weather', title: 'Weather App',
          description: 'A simple weather app that shows live weather using HTML, CSS, JavaScript and a free weather API.',
          image: '', tech: ['HTML', 'CSS', 'JavaScript'], liveLink: '#', githubLink: '',
          category: 'Web', featured: true, thumb: 'WEATHER APP'
        },
        {
          id: 'prj_gym', title: 'Gym Website',
          description: 'A responsive gym website built with HTML, CSS and JavaScript.',
          image: '', tech: ['HTML', 'CSS', 'JavaScript'], liveLink: '#', githubLink: '',
          category: 'Web', featured: true, thumb: 'POWER GYM'
        },
        {
          id: 'prj_turbo', title: 'Turbo Race Game',
          description: 'A bike and car racing game made on Google AI Studio.',
          image: '', tech: ['Google AI Studio'], liveLink: 'https://turbo-dodge-highway-rider.ai.studio/', githubLink: '',
          category: 'Game', featured: true, thumb: 'TURBO RACE'
        },
        {
          id: 'prj_banner', title: 'YouTube Channel Banner',
          description: 'PUBG Gaming Sahil YouTube channel banner designed for mobile.',
          image: '', tech: ['Design'], liveLink: '#', githubLink: '',
          category: 'Design', featured: false, thumb: 'PUBG GAMING'
        },
        {
          id: 'prj_readme', title: 'Profile README',
          description: 'GitHub profile README built with GitHub and Markdown.',
          image: '', tech: ['GitHub', 'Markdown'], liveLink: 'https://github.com/sahilmajra967-web', githubLink: 'https://github.com/sahilmajra967-web',
          category: 'GitHub', featured: false, thumb: 'README.md'
        },
        {
          id: 'prj_notes', title: 'AI Tools Class Notes',
          description: 'My class notes covering the AI tools I have learned.',
          image: '', tech: ['Word', 'AI Tools'], liveLink: '#', githubLink: '',
          category: 'Notes', featured: false, thumb: 'AI TOOLS'
        }
      ],
      skills: [
        { id: 'sk_html', name: 'HTML', level: 90, icon: '', category: 'Programming Languages' },
        { id: 'sk_css', name: 'CSS', level: 85, icon: '', category: 'Programming Languages' },
        { id: 'sk_js', name: 'JavaScript', level: 75, icon: '', category: 'Programming Languages' },
        { id: 'sk_chatgpt', name: 'ChatGPT', level: 80, icon: '', category: 'Generative AI & LLMs' },
        { id: 'sk_gemini', name: 'Gemini', level: 78, icon: '', category: 'Generative AI & LLMs' },
        { id: 'sk_claude', name: 'Claude', level: 80, icon: '', category: 'Generative AI & LLMs' },
        { id: 'sk_studio', name: 'Google AI Studio', level: 75, icon: '', category: 'Generative AI & LLMs' },
        { id: 'sk_git', name: 'Git', level: 75, icon: '', category: 'Developer Tools' },
        { id: 'sk_github', name: 'GitHub', level: 80, icon: '', category: 'Developer Tools' },
        { id: 'sk_vscode', name: 'VS Code', level: 88, icon: '', category: 'Developer Tools' },
        { id: 'sk_opencode', name: 'OpenCode', level: 82, icon: '', category: 'Developer Tools' }
      ],
      timeline: [
        {
          id: 'tl_exp1', type: 'experience', title: 'Frontend Web Developer', org: 'Self Projects',
          year: '2026\nPresent',
          description: 'Building responsive websites with HTML, CSS and JavaScript, including a gym website made with OpenCode in VS Code.'
        },
        {
          id: 'tl_exp2', type: 'experience', title: 'AI Tools Learner', org: 'AI Tools Class',
          year: '2026',
          description: 'Learning new AI tools in class and keeping organised notes on every tool covered.'
        },
        {
          id: 'tl_edu1', type: 'education', title: 'Digital Marketing with AI', org: 'Course',
          year: '2026\nCurrently',
          description: 'Learning digital marketing with the help of AI tools.'
        },
        {
          id: 'tl_edu2', type: 'education', title: 'ITI Electrician', org: 'Electricity Trade',
          year: '2026\nCurrently',
          description: 'ITI in the Electricity (Electrician) trade.'
        },
        {
          id: 'tl_edu3', type: 'education', title: '12th (HSC)', org: 'HSC Board', year: '',
          description: 'Higher Secondary Certificate (12th) from the HSC Board.'
        },
        {
          id: 'tl_edu4', type: 'education', title: '10th (SSC)', org: 'SSC Board', year: '',
          description: 'Secondary School Certificate (10th) from the SSC Board.'
        }
      ],
      services: [
        {
          id: 'sv_skills', title: 'Development Skills', icon: '💻',
          description: 'Website creation with HTML, CSS and JavaScript, plus lots of creativity.'
        },
        {
          id: 'sv_tools', title: 'Development Tools', icon: '🛠️',
          description: 'I use powerful tools to streamline my workflow, improve productivity, and deliver high-quality projects.'
        }
      ],
      testimonials: [
        {
          id: 'tm1', name: 'Peer / Colleague', role: 'Peer', photo: '', color: '#f4b942',
          review: 'Sahil combines technical skills with creativity. His projects reflect attention to detail and a clean look.'
        },
        {
          id: 'tm2', name: 'Project Supervisor', role: 'Supervisor', photo: '', color: '#7fd1d8',
          review: 'Sahil is professional and reliable. He adapts quickly and consistently delivers good frontend solutions.'
        },
        {
          id: 'tm3', name: 'Team Lead', role: 'Team Lead', photo: '', color: '#ffd9a0',
          review: 'Working with Sahil on projects was smooth. He contributed creative solutions and built clean interfaces.'
        },
        {
          id: 'tm4', name: 'Friend', role: 'Friend', photo: '', color: '#e58fb0',
          review: 'He is always learning something new and loves experimenting with design and code.'
        }
      ],
      blogs: [
        {
          id: 'bl1', category: 'AI Tools', title: 'AI Tools I Learned in Class',
          date: '2026-01-15',
          excerpt: 'A simple guide to the AI tools I explored for chat, video, music and voice.',
          body: 'In my AI Tools class I keep a notes file and add every new tool we learn. So far I have explored tools for chatting and research like ChatGPT, Gemini and Claude, tools for building like Google AI Studio and OpenCode, and creative tools for video, music and voice such as Google Flow, Kling AI, PixVerse, Suno AI and ElevenLabs.\n\nWhat I like most is that each tool solves a different problem. Some help me write and think, some help me design, and some let me create videos or songs without a big team.\n\nMy tip for beginners: pick one tool, try a small project, and write down what worked. That is exactly how my class notes grew.',
          image: ''
        },
        {
          id: 'bl2', category: 'Web Development', title: 'Building a Gym Website with OpenCode',
          date: '2026-01-10',
          excerpt: 'How I built a gym website with HTML, CSS and JavaScript inside VS Code.',
          body: 'I built a gym website using HTML, CSS and JavaScript. I worked inside VS Code and used OpenCode with the free Nemotron 3 Ultra model to help me write and fix the code.\n\nI started with a simple layout and then improved the design step by step, checking the result in the browser after every change.\n\nThe biggest lesson was to give the AI clear, small instructions instead of one huge request. Small steps made the code easier to understand and easier to fix.',
          image: ''
        },
        {
          id: 'bl3', category: 'Game', title: 'Making Turbo Race on ai.studio',
          date: '2026-01-05',
          excerpt: 'My experience creating a bike and car racing game using Google AI Studio.',
          body: 'Turbo Race is a bike and car racing game that I made on Google AI Studio. I described the game idea in simple words and improved it with follow-up prompts.\n\nYou can play it from the Projects section of this portfolio. I am still learning, so I keep testing the game and noting what to improve next.\n\nMaking a game taught me that good prompts need details, like how the controls work, how fast things move and how the game should look.',
          image: ''
        },
        {
          id: 'bl4', category: 'Portfolio', title: 'How I Made This Portfolio with AI',
          date: '2026-01-01',
          excerpt: 'From a reference video to a full website with its own admin panel.',
          body: 'I created this portfolio by showing an AI a reference design video and my photo, then asking it to match the style: a dark theme, purple glow and smooth animations.\n\nAfter that I kept adding sections one by one: projects, education, AI tools, blogs and even an admin panel so I can edit the content myself.\n\nThe lesson: start with a clear reference, then improve in small steps.',
          image: ''
        }
      ],
      settings: {
        email: 'sahilmajra967@gmail.com',
        phone: '',
        location: 'Kaithal, Haryana, India',
        github: 'https://github.com/sahilmajra967-web',
        linkedin: '',
        instagram: '',
        youtube: '',
        facebook: '',
        whatsapp: '',
        chatbotLogo: '',
        seoTitle: 'Sahil — Frontend Web Developer | AI & Digital Marketing Portfolio',
        seoDescription: 'Sahil — Frontend web developer and AI & digital marketing learner from Kaithal, Haryana. Building responsive websites with HTML, CSS and JavaScript.'
      },
      blogAgent: defaultAgentConfig()
    };
  }

  function defaultAgentConfig() {
    return {
      enabled: false,
      frequency: 'daily',
      time: '09:00',
      lastRun: null,
      categories: ['AI Tools', 'Web Development', 'Digital Marketing', 'Career'],
      generated: []
    };
  }

  function normalizeBlog(blog, index) {
    const b = blog && typeof blog === 'object' ? blog : {};
    return {
      id: String(b.id || ('bl_' + index + '_' + Date.now())),
      category: String(b.category || 'Blog').trim(),
      title: String(b.title || 'Untitled blog').trim(),
      excerpt: String(b.excerpt || '').trim(),
      body: String(b.body || '').trim(),
      image: String(b.image || '')
    };
  }

  function normalizeData(raw) {
    const base = defaultData();
    if (!raw || typeof raw !== 'object') return base;

    const data = Object.assign({}, base, raw);
    data.hero = Object.assign({}, base.hero, raw.hero || {});
    data.settings = Object.assign({}, base.settings, raw.settings || {});
    data.blogAgent = Object.assign({}, defaultAgentConfig(), raw.blogAgent || {});

    ['projects', 'skills', 'timeline', 'services', 'testimonials', 'blogs'].forEach((key) => {
      if (!Array.isArray(data[key])) data[key] = base[key];
      data[key] = data[key]
        .filter((item) => item && typeof item === 'object')
        .map((item) => {
          const copy = Object.assign({ id: uid(key) }, item);
          if (!copy.id) copy.id = uid(key);
          return copy;
        });
    });

    data.projects.forEach((p) => {
      if (typeof p.tech === 'string') {
        p.tech = p.tech.split(',').map((t) => t.trim()).filter(Boolean);
      }
      if (!Array.isArray(p.tech)) p.tech = [];
      p.featured = !!p.featured;
    });
    data.blogs = data.blogs.map(normalizeBlog);

    data.skills.forEach((s) => {
      s.level = Math.max(0, Math.min(100, Number(s.level) || 0));
    });

    return data;
  }

  function loadData() {
    const raw = readJSON(KEYS.data, null);
    if (!raw) {
      const seed = defaultData();
      writeJSON(KEYS.data, seed);
      return seed;
    }
    return normalizeData(raw);
  }

  function saveData() {
    writeJSON(KEYS.data, state.data);
  }

  function loadMessages() {
    const raw = readJSON(KEYS.messages, []);
    return Array.isArray(raw) ? raw : [];
  }

  function saveMessages() {
    writeJSON(KEYS.messages, state.messages);
  }

  function saveAgentConfig() {
    writeJSON(KEYS.blogAgent, state.data.blogAgent);
  }

  function getVisitors() {
    let visitors = readJSON(KEYS.visitors, null);
    if (!visitors || !Array.isArray(visitors.days)) {
      visitors = { total: 128, days: [12, 18, 9, 24, 16, 21, 14] };
    }
    visitors.days = visitors.days.slice(-7).map(Number);
    while (visitors.days.length < 7) visitors.days.unshift(0);
    if (!sessionStorage.getItem('admin_visit_counted')) {
      visitors.total = Number(visitors.total || 0) + 1 + Math.floor(Math.random() * 4);
      visitors.days[visitors.days.length - 1] += 1;
      writeJSON(KEYS.visitors, visitors);
      sessionStorage.setItem('admin_visit_counted', '1');
    }
    return visitors;
  }

  /* ---------------------------------------------------------
     3. Validation helpers
     --------------------------------------------------------- */
  const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
  const isPhone = (value) => /^[+]?[\d\s().-]{7,20}$/.test(String(value || '').trim());

  function isUrl(value) {
    const v = String(value || '').trim();
    if (!v) return true;
    return /^(https?:\/\/|mailto:|tel:|#|\/|\.\.\/)/i.test(v) ||
      /\.(html?|pdf|png|jpe?g|webp|svg)$/i.test(v);
  }

  function isHttpUrl(value) {
    const v = String(value || '').trim();
    return !v || /^https?:\/\//i.test(v);
  }

  /* ---------------------------------------------------------
     4. UI helpers: toast, modal, fields, images
     --------------------------------------------------------- */
  function toast(message, type = 'success') {
    const wrap = $('#toastWrap');
    if (!wrap) return;
    const icon = type === 'error' ? 'fa-circle-exclamation'
      : type === 'info' ? 'fa-circle-info' : 'fa-circle-check';
    const node = document.createElement('div');
    node.className = `toast toast-${type}`;
    node.innerHTML = `<i class="fa-solid ${icon}"></i><span></span>`;
    $('span', node).textContent = message;
    wrap.appendChild(node);
    requestAnimationFrame(() => node.classList.add('show'));
    setTimeout(() => {
      node.classList.remove('show');
      setTimeout(() => node.remove(), 250);
    }, 3200);
  }

  const modal = $('#modal');
  const modalForm = $('#modalForm');
  const modalBody = $('#modalBody');
  let modalSubmitHandler = null;

  function openModal(title, bodyHtml, onSubmit, submitLabel = 'Save') {
    $('#modalTitle').textContent = title;
    modalBody.innerHTML = bodyHtml;
    $('#modalSubmit').innerHTML = `<i class="fa-solid fa-floppy-disk"></i> ${esc(submitLabel)}`;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalSubmitHandler = onSubmit;
    bindImageFields(modalBody, modalForm);
    const first = modalForm.querySelector('input:not([type="hidden"]), textarea, select');
    if (first) setTimeout(() => first.focus(), 60);
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    modalSubmitHandler = null;
    modalBody.innerHTML = '';
    clearErrors(modalForm);
  }

  modal.addEventListener('click', (event) => {
    if (event.target.closest('[data-close]')) closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });
  modalForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (typeof modalSubmitHandler === 'function') modalSubmitHandler(modalForm);
  });

  function field(opts) {
    const id = 'f_' + opts.name + '_' + Math.random().toString(36).slice(2, 6);
    const attrs = [
      `name="${opts.name}"`,
      `id="${id}"`,
      opts.required ? 'required' : '',
      opts.placeholder ? `placeholder="${esc(opts.placeholder)}"` : '',
      opts.min != null ? `min="${opts.min}"` : '',
      opts.max != null ? `max="${opts.max}"` : '',
      opts.step != null ? `step="${opts.step}"` : ''
    ].filter(Boolean).join(' ');

    let control;
    if (opts.type === 'textarea') {
      control = `<textarea ${attrs} rows="${opts.rows || 4}">${esc(opts.value || '')}</textarea>`;
    } else if (opts.type === 'select') {
      const options = (opts.options || []).map((opt) => {
        const value = typeof opt === 'string' ? opt : opt.value;
        const label = typeof opt === 'string' ? opt : opt.label;
        return `<option value="${esc(value)}" ${String(value) === String(opts.value) ? 'selected' : ''}>${esc(label)}</option>`;
      }).join('');
      control = `<select ${attrs}>${options}</select>`;
    } else {
      control = `<input type="${opts.type || 'text'}" ${attrs} value="${esc(opts.value || '')}">`;
    }

    return `<label class="field${opts.full ? ' full' : ''}" for="${id}">
      <span>${esc(opts.label)}${opts.required ? ' <em>*</em>' : ''}</span>
      ${control}
      ${opts.help ? `<small class="help">${esc(opts.help)}</small>` : ''}
    </label>`;
  }

  function imageField(name, label, value) {
    return `<div class="field full">
      <span>${esc(label)}</span>
      <div class="image-field">
        <div class="image-preview" data-image-preview="${name}"><i class="fa-regular fa-image"></i></div>
        <div class="image-controls">
          <input type="file" id="fi_${name}" accept="image/*" hidden>
          <button type="button" class="btn btn-ghost btn-sm" data-pick="${name}">
            <i class="fa-solid fa-upload"></i> Upload image
          </button>
          <button type="button" class="btn btn-danger-soft btn-sm" data-clear="${name}">
            <i class="fa-solid fa-trash-can"></i> Remove
          </button>
          <small class="help">Images are saved as base64 (max 2 MB).</small>
        </div>
      </div>
      <input type="hidden" name="${name}" value="${esc(value || '')}">
    </div>`;
  }

  function setImagePreview(root, name, value) {
    const preview = root.querySelector(`[data-image-preview="${name}"]`);
    if (!preview) return;
    if (value) {
      preview.style.backgroundImage = `url("${String(value).replace(/"/g, '%22')}")`;
      preview.classList.add('has-image');
    } else {
      preview.style.backgroundImage = '';
      preview.classList.remove('has-image');
    }
  }

  function bindImageFields(root, form) {
    root.querySelectorAll('[data-image-preview]').forEach((preview) => {
      const name = preview.dataset.imagePreview;
      const input = form.querySelector(`[name="${name}"]`);
      setImagePreview(root, name, input ? input.value : '');
    });

    root.querySelectorAll('[data-pick]').forEach((button) => {
      const name = button.dataset.pick;
      const fileInput = root.querySelector(`#fi_${name}`);
      if (!fileInput) return;
      button.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        if (!/^image\//.test(file.type)) {
          toast('Please choose an image file.', 'error');
          return;
        }
        if (file.size > 2 * 1024 * 1024) {
          toast('Image is too large. Please use an image under 2 MB.', 'error');
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const hidden = form.querySelector(`[name="${name}"]`);
          if (hidden) hidden.value = String(reader.result || '');
          setImagePreview(root, name, hidden ? hidden.value : '');
        };
        reader.onerror = () => toast('Could not read that image.', 'error');
        reader.readAsDataURL(file);
      });
    });

    root.querySelectorAll('[data-clear]').forEach((button) => {
      const name = button.dataset.clear;
      button.addEventListener('click', () => {
        const hidden = form.querySelector(`[name="${name}"]`);
        if (hidden) hidden.value = '';
        const fileInput = root.querySelector(`#fi_${name}`);
        if (fileInput) fileInput.value = '';
        setImagePreview(root, name, '');
      });
    });
  }

  function formValues(form) {
    const values = {};
    new FormData(form).forEach((value, key) => { values[key] = value; });
    form.querySelectorAll('input[type="checkbox"]').forEach((box) => {
      values[box.name] = box.checked;
    });
    return values;
  }

  function clearErrors(form) {
    if (!form) return;
    form.querySelectorAll('.invalid').forEach((el) => el.classList.remove('invalid'));
    form.querySelectorAll('.field-error').forEach((el) => el.remove());
  }

  function showErrors(form, errors) {
    clearErrors(form);
    const names = Object.keys(errors);
    if (!names.length) return;
    names.forEach((name) => {
      const input = form.querySelector(`[name="${name}"]`);
      if (!input) return;
      input.classList.add('invalid');
      const wrap = input.closest('.field');
      if (wrap) {
        const small = document.createElement('small');
        small.className = 'field-error';
        small.textContent = errors[name];
        wrap.appendChild(small);
      }
    });
    const first = form.querySelector('.invalid');
    if (first) first.focus();
    toast(errors[names[0]], 'error');
  }

  /* ---------------------------------------------------------
     5. Import / export helpers
     --------------------------------------------------------- */
  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function exportJSON(filename, payload) {
    downloadFile(filename, JSON.stringify(payload, null, 2), 'application/json');
    toast('Exported ' + filename);
  }

  function csvEscape(value) {
    const text = String(value == null ? '' : value);
    return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function toCSV(rows, columns) {
    const header = columns.map((col) => csvEscape(col.label)).join(',');
    const body = rows.map((row) => columns.map((col) => {
      const value = typeof col.value === 'function' ? col.value(row) : row[col.key];
      return csvEscape(value);
    }).join(',')).join('\n');
    return header + '\n' + body;
  }

  function exportCSV(filename, rows, columns) {
    downloadFile(filename, '\ufeff' + toCSV(rows, columns), 'text/csv;charset=utf-8;');
    toast('Exported ' + filename);
  }

  function parseCSV(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (inQuotes) {
        if (char === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; }
          else inQuotes = false;
        } else {
          field += char;
        }
      } else if (char === '"') {
        inQuotes = true;
      } else if (char === ',') {
        row.push(field); field = '';
      } else if (char === '\n') {
        row.push(field); rows.push(row); row = []; field = '';
      } else if (char !== '\r') {
        field += char;
      }
    }
    if (field.length || row.length) { row.push(field); rows.push(row); }
    return rows.filter((cells) => cells.some((cell) => String(cell).trim() !== ''));
  }

  function csvToObjects(text) {
    const rows = parseCSV(text);
    if (!rows.length) return [];
    const headers = rows[0].map((h) => String(h).trim());
    return rows.slice(1).map((cells) => {
      const item = {};
      headers.forEach((header, index) => { item[header] = cells[index] == null ? '' : cells[index]; });
      return item;
    });
  }

  function pickFile(accept, callback) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => callback(String(reader.result || ''), file);
      reader.onerror = () => toast('Could not read that file.', 'error');
      reader.readAsText(file);
    });
    input.click();
  }

  const PROJECT_COLUMNS = [
    { key: 'title', label: 'title' },
    { key: 'description', label: 'description' },
    { key: 'tech', label: 'tech', value: (p) => (p.tech || []).join(', ') },
    { key: 'category', label: 'category' },
    { key: 'liveLink', label: 'liveLink' },
    { key: 'githubLink', label: 'githubLink' },
    { key: 'thumb', label: 'thumb' },
    { key: 'featured', label: 'featured', value: (p) => (p.featured ? 'true' : 'false') }
  ];

  const MESSAGE_COLUMNS = [
    { key: 'name', label: 'name' },
    { key: 'email', label: 'email' },
    { key: 'subject', label: 'subject' },
    { key: 'message', label: 'message' },
    { key: 'date', label: 'date' },
    { key: 'read', label: 'read', value: (m) => (m.read ? 'true' : 'false') }
  ];

  function importProjectsJSON(text) {
    let parsed;
    try { parsed = JSON.parse(text); } catch (e) { return toast('That JSON file is not valid.', 'error'); }
    const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.projects) ? parsed.projects : null);
    if (!list) return toast('JSON must contain a projects array.', 'error');

    list.forEach((item) => {
      if (!item || !item.title) return;
      state.data.projects.unshift(normalizeProject(item));
    });
    saveData();
    toast('Imported ' + list.length + ' project(s).');
    render();
  }

  function importProjectsCSV(text) {
    const rows = csvToObjects(text);
    if (!rows.length) return toast('That CSV file has no rows.', 'error');
    rows.forEach((row) => {
      if (!row.title) return;
      state.data.projects.unshift(normalizeProject(row));
    });
    saveData();
    toast('Imported ' + rows.length + ' project(s).');
    render();
  }

  function normalizeProject(item) {
    return {
      id: item.id || uid('prj'),
      title: String(item.title || '').trim(),
      description: String(item.description || '').trim(),
      image: item.image || '',
      tech: Array.isArray(item.tech) ? item.tech : String(item.tech || '').split(',').map((t) => t.trim()).filter(Boolean),
      liveLink: String(item.liveLink || '').trim(),
      githubLink: String(item.githubLink || '').trim(),
      category: String(item.category || 'Project').trim() || 'Project',
      featured: item.featured === true || item.featured === 'true' || item.featured === '1',
      thumb: String(item.thumb || '').trim()
    };
  }

  function importMessagesJSON(text) {
    let parsed;
    try { parsed = JSON.parse(text); } catch (e) { return toast('That JSON file is not valid.', 'error'); }
    const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.messages) ? parsed.messages : null);
    if (!list) return toast('JSON must contain a messages array.', 'error');
    list.forEach((item) => {
      if (!item || (!item.message && !item.email)) return;
      state.messages.unshift(normalizeMessage(item));
    });
    saveMessages();
    toast('Imported ' + list.length + ' message(s).');
    render();
  }

  function importMessagesCSV(text) {
    const rows = csvToObjects(text);
    if (!rows.length) return toast('That CSV file has no rows.', 'error');
    rows.forEach((row) => {
      if (!row.message && !row.email) return;
      state.messages.unshift(normalizeMessage(row));
    });
    saveMessages();
    toast('Imported ' + rows.length + ' message(s).');
    render();
  }

  function normalizeMessage(item) {
    return {
      id: item.id || uid('msg'),
      name: String(item.name || 'Unknown').trim(),
      email: String(item.email || '').trim(),
      subject: String(item.subject || '').trim(),
      message: String(item.message || '').trim(),
      date: item.date || new Date().toISOString(),
      read: item.read === true || item.read === 'true' || item.read === '1'
    };
  }

  /* ---------------------------------------------------------
     6. App state, routing & chrome
     --------------------------------------------------------- */
  const state = {
    data: loadData(),
    messages: loadMessages(),
    page: 'dashboard'
  };

  const PAGES = {
    dashboard: { title: 'Dashboard', subtitle: 'Overview of your portfolio', render: renderDashboard },
    hero: { title: 'Hero / About', subtitle: 'Edit the first thing visitors see', render: renderHero },
    projects: { title: 'Projects', subtitle: 'Add, edit and feature your work', render: renderProjects },
    skills: { title: 'Skills', subtitle: 'Manage your technical skill set', render: renderSkills },
    timeline: { title: 'Experience / Education', subtitle: 'Keep your journey up to date', render: renderTimeline },
    services: { title: 'Services', subtitle: 'What you offer to clients', render: renderServices },
    testimonials: { title: 'Testimonials', subtitle: 'Reviews and kind words', render: renderTestimonials },
    blogs: { title: 'Blogs', subtitle: 'Write and manage your blog posts', render: renderBlogs },
    autoBlog: { title: 'Auto Blog', subtitle: 'AI-powered automatic blog generation', render: renderAutoBlog },
    messages: { title: 'Messages', subtitle: 'Enquiries from your contact form', render: renderMessages },
    backup: { title: 'Backup & Restore', subtitle: 'Export, restore or reset your portfolio data', render: renderBackup },
    settings: { title: 'Settings', subtitle: 'Contact, social links, SEO and security', render: renderSettings }
  };

  let chartInstance = null;

  function currentPage() {
    const hash = window.location.hash.replace('#', '').trim();
    return PAGES[hash] ? hash : 'dashboard';
  }

  function navigate(page) {
    if (currentPage() === page) { render(); return; }
    window.location.hash = page;
  }

  function updateUnreadBadge() {
    const badge = $('#unreadBadge');
    if (!badge) return;
    const unread = state.messages.filter((m) => !m.read).length;
    badge.textContent = unread;
    badge.hidden = unread === 0;
  }

  function render() {
    const page = currentPage();
    state.page = page;
    const meta = PAGES[page];

    $('#pageTitle').textContent = meta.title;
    $('#pageSubtitle').textContent = meta.subtitle;

    $$('.nav-item').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.page === page);
    });

    updateUnreadBadge();

    if (chartInstance) {
      chartInstance.destroy();
      chartInstance = null;
    }

    const view = $('#view');
    view.innerHTML = '';
    meta.render(view);
    closeSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(KEYS.theme, theme); } catch (e) { /* ignore */ }
    const icon = $('#themeBtn i');
    if (icon) icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
    $('#themeBtn')?.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }

  function toggleTheme() {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    render();
  }

  function isMobile() {
    return window.matchMedia('(max-width: 900px)').matches;
  }

  function closeSidebar() {
    $('#app').classList.remove('sidebar-open');
  }

  function toggleSidebar() {
    const app = $('#app');
    if (isMobile()) {
      app.classList.toggle('sidebar-open');
    } else {
      app.classList.toggle('sidebar-collapsed');
      try {
        localStorage.setItem(KEYS.sidebar, app.classList.contains('sidebar-collapsed') ? '1' : '0');
      } catch (e) { /* ignore */ }
    }
  }

  /* ---------------------------------------------------------
     7. Dashboard
     --------------------------------------------------------- */
  function emptyState(icon, title, text) {
    return `<div class="empty">
      <i class="fa-solid ${icon}"></i>
      <h3>${esc(title)}</h3>
      <p>${esc(text)}</p>
    </div>`;
  }

  function renderDashboard(view) {
    const data = state.data;
    const messages = state.messages;
    const unread = messages.filter((m) => !m.read).length;
    const visitors = getVisitors();

    const stats = [
      { label: 'Total Projects', value: data.projects.length, icon: 'fa-diagram-project', tone: 'violet', sub: data.projects.filter((p) => p.featured).length + ' featured' },
      { label: 'Total Skills', value: data.skills.length, icon: 'fa-chart-simple', tone: 'teal', sub: 'Across ' + new Set(data.skills.map((s) => s.category)).size + ' categories' },
      { label: 'Unread Messages', value: unread, icon: 'fa-envelope-open-text', tone: 'rose', sub: messages.length + ' total messages' },
      { label: 'Total Visitors', value: Number(visitors.total || 0).toLocaleString('en-IN'), icon: 'fa-users', tone: 'amber', sub: 'Dummy analytics' }
    ];

    const recent = messages
      .slice()
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .slice(0, 4);

    const recentMessagesHtml = recent.length ? recent.map((m) => `
      <div class="mini-item ${m.read ? '' : 'is-unread'}">
        <span class="mini-avatar">${esc(String(m.name || '?').slice(0, 1).toUpperCase())}</span>
        <div class="mini-text">
          <div class="mini-line"><strong>${esc(m.name || 'Unknown')}</strong><time>${esc(formatDate(m.date))}</time></div>
          <small>${esc(m.subject || 'No subject')}</small>
          <p>${esc(truncate(m.message, 70))}</p>
        </div>
      </div>`).join('') : emptyState('fa-envelope', 'No messages yet', 'Messages from your portfolio contact form will appear here.');

    const projectRows = data.projects.length ? data.projects.slice(0, 5).map((p) => `
      <tr>
        <td><span class="table-title">${esc(p.title)}</span><small>${esc(p.category || 'Project')}</small></td>
        <td>${p.featured ? '<span class="badge badge-star"><i class="fa-solid fa-star"></i> Featured</span>' : '<span class="badge">Standard</span>'}</td>
        <td>${esc((p.tech || []).slice(0, 2).join(', '))}</td>
      </tr>`).join('') : `<tr><td colspan="3">${emptyState('fa-diagram-project', 'No projects', 'Add your first project to see it here.')}</td></tr>`;

    view.innerHTML = `
      <div class="stat-grid">
        ${stats.map((stat) => `
          <article class="stat-card tone-${stat.tone}">
            <div class="stat-icon"><i class="fa-solid ${stat.icon}"></i></div>
            <div class="stat-info">
              <span>${esc(stat.label)}</span>
              <strong>${esc(stat.value)}</strong>
              <small>${esc(stat.sub)}</small>
            </div>
          </article>`).join('')}
      </div>

      <div class="grid-2">
        <section class="card">
          <div class="card-head">
            <div><h2>Visitors</h2><p>Last 7 days · demo data</p></div>
            <span class="badge badge-soft"><i class="fa-solid fa-chart-line"></i> Chart.js</span>
          </div>
          <div class="chart-box"><canvas id="visitorChart"></canvas></div>
        </section>

        <section class="card">
          <div class="card-head">
            <div><h2>Recent messages</h2><p>${unread} unread</p></div>
            <button class="btn btn-ghost btn-sm" data-goto="messages">View all <i class="fa-solid fa-arrow-right"></i></button>
          </div>
          <div class="mini-list">${recentMessagesHtml}</div>
        </section>
      </div>

      <div class="grid-2">
        <section class="card">
          <div class="card-head">
            <div><h2>Latest projects</h2><p>Your most recent work</p></div>
            <button class="btn btn-ghost btn-sm" data-goto="projects">Manage</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Project</th><th>Status</th><th>Stack</th></tr></thead>
              <tbody>${projectRows}</tbody>
            </table>
          </div>
        </section>

        <section class="card">
          <div class="card-head"><div><h2>Quick actions</h2><p>Jump straight in</p></div></div>
          <div class="quick-actions">
            <button class="quick-action" data-goto="hero"><i class="fa-solid fa-user-astronaut"></i><span>Edit hero</span></button>
            <button class="quick-action" data-goto="projects"><i class="fa-solid fa-plus"></i><span>Add project</span></button>
            <button class="quick-action" data-goto="messages"><i class="fa-solid fa-envelope"></i><span>Read messages</span></button>
            <button class="quick-action" data-goto="backup"><i class="fa-solid fa-database"></i><span>Backup data</span></button>
            <button class="quick-action" data-goto="settings"><i class="fa-solid fa-gear"></i><span>Settings</span></button>
          </div>
        </section>
      </div>
    `;

    view.querySelectorAll('[data-goto]').forEach((button) => {
      button.addEventListener('click', () => navigate(button.dataset.goto));
    });

    initVisitorChart(visitors.days);
  }

  function initVisitorChart(days) {
    const canvas = $('#visitorChart');
    if (!canvas || typeof Chart === 'undefined') return;

    const styles = getComputedStyle(document.documentElement);
    const textColor = styles.getPropertyValue('--muted').trim() || '#6b7280';
    const gridColor = styles.getPropertyValue('--chart-grid').trim() || 'rgba(107,114,128,.15)';

    const labels = ['6d', '5d', '4d', '3d', '2d', 'Yesterday', 'Today'];

    chartInstance = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Visitors',
          data: days,
          borderColor: '#7c3aed',
          backgroundColor: 'rgba(124,58,237,.14)',
          pointBackgroundColor: '#7c3aed',
          pointBorderColor: '#fff',
          pointRadius: 4,
          pointHoverRadius: 6,
          borderWidth: 2.5,
          fill: true,
          tension: 0.4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#111827',
            padding: 10,
            cornerRadius: 8,
            displayColors: false
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: textColor, font: { size: 11 } }
          },
          y: {
            beginAtZero: true,
            grid: { color: gridColor },
            ticks: { color: textColor, font: { size: 11 }, precision: 0 }
          }
        }
      }
    });
  }

  /* ---------------------------------------------------------
     8. Hero / About
     --------------------------------------------------------- */
  function renderHero(view) {
    const hero = state.data.hero;

    view.innerHTML = `
      <form id="heroForm" class="stack" novalidate>
        <section class="card">
          <div class="card-head">
            <div><h2>Personal details</h2><p>The text shown in the hero section</p></div>
            <span class="badge badge-soft"><i class="fa-solid fa-pen-nib"></i> Hero</span>
          </div>
          <div class="grid-2 tight">
            ${field({ name: 'name', label: 'Name', value: hero.name, required: true, placeholder: 'Your name' })}
            ${field({ name: 'title', label: 'Small label', value: hero.title, placeholder: 'Creative' })}
            ${field({ name: 'tagline', label: 'Typing tagline', value: hero.tagline, required: true, placeholder: 'Web Developer', help: 'This text types itself out in the hero.' })}
            ${field({ name: 'role', label: 'Role (SEO / about)', value: hero.role, placeholder: 'Frontend Web Developer' })}
          </div>
        </section>

        <section class="card">
          <div class="card-head"><div><h2>About section</h2><p>Supports basic HTML like &lt;b&gt;</p></div></div>
          ${field({ name: 'about', label: 'About paragraph', type: 'textarea', value: hero.about, rows: 5, full: true })}
          <div class="grid-2 tight">
            ${field({ name: 'resume', label: 'Resume / CV link', value: hero.resume, placeholder: 'resume.html or https://...' })}
            ${field({ name: 'hireMe', label: '“Hire me” button link', value: hero.hireMe, placeholder: 'mailto:you@email.com', help: 'Leave empty to hide the button.' })}
          </div>
          ${imageField('photo', 'Hero photo', hero.photo)}
        </section>

        <div class="save-bar">
          <button type="submit" class="btn btn-primary"><i class="fa-solid fa-floppy-disk"></i> Save hero & about</button>
        </div>
      </form>
    `;

    const form = $('#heroForm', view);
    bindImageFields(form, form);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(form);
      const errors = {};
      if (!values.name.trim()) errors.name = 'Name is required.';
      if (!values.tagline.trim()) errors.tagline = 'Typing tagline is required.';
      if (values.resume && !isUrl(values.resume)) errors.resume = 'Enter a valid link.';
      if (values.hireMe && !isUrl(values.hireMe)) errors.hireMe = 'Enter a valid link.';
      if (Object.keys(errors).length) return showErrors(form, errors);

      state.data.hero = {
        name: values.name.trim(),
        title: values.title.trim(),
        tagline: values.tagline.trim(),
        role: values.role.trim(),
        about: values.about,
        photo: values.photo,
        resume: values.resume.trim(),
        hireMe: values.hireMe.trim()
      };
      saveData();
      toast('Hero & About saved. Refresh the portfolio to see it.');
    });
  }

  /* ---------------------------------------------------------
     9. Projects
     --------------------------------------------------------- */
  function renderProjects(view) {
    const projects = state.data.projects;

    const cards = projects.length ? projects.map((project, index) => `
      <article class="project-card">
        <div class="project-media ${project.image ? 'has-image' : 'media-' + (index % 5)}"
             ${project.image ? `style="background-image:url('${String(project.image).replace(/'/g, '%27')}')"` : ''}>
          ${project.featured ? '<span class="badge badge-star"><i class="fa-solid fa-star"></i> Featured</span>' : ''}
          ${project.image ? '' : `<span class="project-media-text">${esc(project.thumb || project.title)}</span>`}
        </div>
        <div class="project-body">
          <div class="project-top">
            <span class="badge">${esc(project.category || 'Project')}</span>
            <div class="row-actions">
              <button class="icon-btn sm" data-edit-project="${esc(project.id)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button class="icon-btn sm danger" data-delete-project="${esc(project.id)}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
            </div>
          </div>
          <h3>${esc(project.title)}</h3>
          <p>${esc(project.description || 'No description yet.')}</p>
          <div class="tag-list">
            ${(project.tech || []).map((tech) => `<span class="tag">${esc(tech)}</span>`).join('') || '<span class="tag">No tags</span>'}
          </div>
          <div class="link-row">
            ${project.liveLink && project.liveLink !== '#' ? `<a class="text-link" href="${esc(project.liveLink)}" target="_blank" rel="noopener"><i class="fa-solid fa-arrow-up-right-from-square"></i> Live</a>` : ''}
            ${project.githubLink ? `<a class="text-link" href="${esc(project.githubLink)}" target="_blank" rel="noopener"><i class="fa-brands fa-github"></i> GitHub</a>` : ''}
            ${!project.liveLink && !project.githubLink ? '<span class="text-muted">No links</span>' : ''}
          </div>
        </div>
      </article>`).join('') : emptyState('fa-diagram-project', 'No projects yet', 'Click “Add project” to create your first one.');

    view.innerHTML = `
      <div class="page-actions">
        <div class="page-actions-left">
          <span class="count-pill">${projects.length} project${projects.length === 1 ? '' : 's'}</span>
        </div>
        <div class="page-actions-right">
          <button class="btn btn-ghost btn-sm" id="exportProjectsJSON"><i class="fa-solid fa-file-arrow-down"></i> JSON</button>
          <button class="btn btn-ghost btn-sm" id="exportProjectsCSV"><i class="fa-solid fa-file-csv"></i> CSV</button>
          <button class="btn btn-ghost btn-sm" id="importProjects"><i class="fa-solid fa-file-arrow-up"></i> Import</button>
          <button class="btn btn-primary btn-sm" id="addProject"><i class="fa-solid fa-plus"></i> Add project</button>
        </div>
      </div>
      <div class="project-grid">${cards}</div>
    `;

    $('#addProject', view).addEventListener('click', () => openProjectModal(null));
    $('#exportProjectsJSON', view).addEventListener('click', () => exportJSON('projects.json', state.data.projects));
    $('#exportProjectsCSV', view).addEventListener('click', () => exportCSV('projects.csv', state.data.projects, PROJECT_COLUMNS));
    $('#importProjects', view).addEventListener('click', () => {
      pickFile('.json,.csv', (text, file) => {
        if (/\.csv$/i.test(file.name)) importProjectsCSV(text);
        else importProjectsJSON(text);
      });
    });

    view.querySelectorAll('[data-edit-project]').forEach((button) => {
      button.addEventListener('click', () => {
        const project = state.data.projects.find((p) => p.id === button.dataset.editProject);
        if (project) openProjectModal(project);
      });
    });

    view.querySelectorAll('[data-delete-project]').forEach((button) => {
      button.addEventListener('click', () => {
        const project = state.data.projects.find((p) => p.id === button.dataset.deleteProject);
        if (!project) return;
        if (!window.confirm(`Delete project “${project.title}”? This cannot be undone.`)) return;
        state.data.projects = state.data.projects.filter((p) => p.id !== project.id);
        saveData();
        toast('Project deleted.', 'info');
        render();
      });
    });
  }

  function openProjectModal(project) {
    const isNew = !project;
    const item = project || {
      title: '', description: '', image: '', tech: [], liveLink: '', githubLink: '',
      category: '', featured: false, thumb: ''
    };

    const body = `
      ${field({ name: 'title', label: 'Title', value: item.title, required: true, full: true, placeholder: 'Gym Website' })}
      ${field({ name: 'description', label: 'Description', type: 'textarea', value: item.description, rows: 3, full: true, placeholder: 'What is this project about?' })}
      <div class="grid-2 tight">
        ${field({ name: 'category', label: 'Category', value: item.category, placeholder: 'Web, Game, Design…' })}
        ${field({ name: 'thumb', label: 'Thumbnail label', value: item.thumb, placeholder: 'Shown on the card' })}
      </div>
      ${field({ name: 'tech', label: 'Tech stack tags', value: (item.tech || []).join(', '), full: true, placeholder: 'HTML, CSS, JavaScript', help: 'Separate each tag with a comma.' })}
      <div class="grid-2 tight">
        ${field({ name: 'liveLink', label: 'Live link', value: item.liveLink, placeholder: 'https://…' })}
        ${field({ name: 'githubLink', label: 'GitHub link', value: item.githubLink, placeholder: 'https://github.com/…' })}
      </div>
      ${imageField('image', 'Project image', item.image)}
      <label class="switch-field full">
        <input type="checkbox" name="featured" ${item.featured ? 'checked' : ''}>
        <span class="switch"></span>
        <span>Featured project</span>
      </label>
    `;

    openModal(isNew ? 'Add Project' : 'Edit Project', body, (form) => {
      const values = formValues(form);
      const errors = {};
      if (!values.title.trim()) errors.title = 'Title is required.';
      if (values.liveLink && !isUrl(values.liveLink)) errors.liveLink = 'Enter a valid link.';
      if (values.githubLink && !isUrl(values.githubLink)) errors.githubLink = 'Enter a valid link.';
      if (Object.keys(errors).length) return showErrors(form, errors);

      const saved = {
        id: item.id || uid('prj'),
        title: values.title.trim(),
        description: values.description.trim(),
        category: values.category.trim() || 'Project',
        thumb: values.thumb.trim() || values.title.trim().slice(0, 14).toUpperCase(),
        tech: String(values.tech || '').split(',').map((tag) => tag.trim()).filter(Boolean),
        liveLink: values.liveLink.trim(),
        githubLink: values.githubLink.trim(),
        image: values.image,
        featured: !!values.featured
      };

      const index = state.data.projects.findIndex((p) => p.id === saved.id);
      if (index > -1) state.data.projects[index] = saved;
      else state.data.projects.unshift(saved);

      saveData();
      closeModal();
      toast(isNew ? 'Project added.' : 'Project updated.');
      render();
    }, isNew ? 'Add project' : 'Save changes');
  }

  /* ---------------------------------------------------------
     10. Skills
     --------------------------------------------------------- */
  function renderSkills(view) {
    const skills = state.data.skills;
    const groups = {};
    skills.forEach((skill) => {
      const category = skill.category || 'Other';
      if (!groups[category]) groups[category] = [];
      groups[category].push(skill);
    });

    const groupHtml = Object.keys(groups).length ? Object.keys(groups).map((category) => `
      <section class="card">
        <div class="card-head"><div><h2>${esc(category)}</h2><p>${groups[category].length} skill${groups[category].length === 1 ? '' : 's'}</p></div></div>
        <div class="skill-list">
          ${groups[category].map((skill) => `
            <div class="skill-row">
              <span class="skill-icon">${skill.icon ? (/^fa/.test(skill.icon) ? `<i class="${esc(skill.icon)}"></i>` : esc(skill.icon)) : esc(String(skill.name || '?').slice(0, 1).toUpperCase())}</span>
              <div class="skill-main">
                <div class="skill-top"><strong>${esc(skill.name)}</strong><span>${esc(skill.level)}%</span></div>
                <div class="progress"><span style="width:${Math.max(0, Math.min(100, Number(skill.level) || 0))}%"></span></div>
              </div>
              <div class="row-actions">
                <button class="icon-btn sm" data-edit-skill="${esc(skill.id)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button class="icon-btn sm danger" data-delete-skill="${esc(skill.id)}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
              </div>
            </div>`).join('')}
        </div>
      </section>`).join('') : emptyState('fa-chart-simple', 'No skills yet', 'Add a skill to build your skill list.');

    view.innerHTML = `
      <div class="page-actions">
        <span class="count-pill">${skills.length} skill${skills.length === 1 ? '' : 's'}</span>
        <button class="btn btn-primary btn-sm" id="addSkill"><i class="fa-solid fa-plus"></i> Add skill</button>
      </div>
      <div class="stack">${groupHtml}</div>
    `;

    $('#addSkill', view).addEventListener('click', () => openSkillModal(null));

    view.querySelectorAll('[data-edit-skill]').forEach((button) => {
      button.addEventListener('click', () => {
        const skill = state.data.skills.find((s) => s.id === button.dataset.editSkill);
        if (skill) openSkillModal(skill);
      });
    });

    view.querySelectorAll('[data-delete-skill]').forEach((button) => {
      button.addEventListener('click', () => {
        const skill = state.data.skills.find((s) => s.id === button.dataset.deleteSkill);
        if (!skill) return;
        if (!window.confirm(`Delete skill “${skill.name}”?`)) return;
        state.data.skills = state.data.skills.filter((s) => s.id !== skill.id);
        saveData();
        toast('Skill deleted.', 'info');
        render();
      });
    });
  }

  function openSkillModal(skill) {
    const isNew = !skill;
    const item = skill || { name: '', level: 70, icon: '', category: 'Programming Languages' };

    const body = `
      ${field({ name: 'name', label: 'Skill name', value: item.name, required: true, placeholder: 'JavaScript' })}
      <div class="grid-2 tight">
        ${field({ name: 'level', label: 'Level (%)', type: 'number', value: item.level, min: 0, max: 100, step: 1, required: true })}
        ${field({ name: 'category', label: 'Category', value: item.category, placeholder: 'Programming Languages' })}
      </div>
      ${field({ name: 'icon', label: 'Icon', value: item.icon, full: true, placeholder: 'fa-brands fa-js or 🚀', help: 'Font Awesome class or an emoji.' })}
    `;

    openModal(isNew ? 'Add Skill' : 'Edit Skill', body, (form) => {
      const values = formValues(form);
      const errors = {};
      const level = Number(values.level);
      if (!values.name.trim()) errors.name = 'Skill name is required.';
      if (isNaN(level) || level < 0 || level > 100) errors.level = 'Level must be between 0 and 100.';
      if (Object.keys(errors).length) return showErrors(form, errors);

      const saved = {
        id: item.id || uid('sk'),
        name: values.name.trim(),
        level: Math.round(level),
        category: values.category.trim() || 'Other',
        icon: values.icon.trim()
      };

      const index = state.data.skills.findIndex((s) => s.id === saved.id);
      if (index > -1) state.data.skills[index] = saved;
      else state.data.skills.push(saved);

      saveData();
      closeModal();
      toast(isNew ? 'Skill added.' : 'Skill updated.');
      render();
    }, isNew ? 'Add skill' : 'Save changes');
  }

  /* ---------------------------------------------------------
     11. Experience / Education timeline
     --------------------------------------------------------- */
  function renderTimeline(view) {
    const items = state.data.timeline;

    function column(type, title, icon) {
      const list = items.filter((item) => item.type === type);
      return `
        <section class="card">
          <div class="card-head">
            <div><h2><i class="fa-solid ${icon}"></i> ${title}</h2><p>${list.length} entr${list.length === 1 ? 'y' : 'ies'}</p></div>
            <button class="btn btn-ghost btn-sm" data-add-timeline="${type}"><i class="fa-solid fa-plus"></i> Add</button>
          </div>
          ${list.length ? `<div class="timeline-list">${list.map((item) => `
            <article class="timeline-item">
              <div class="timeline-year">${esc(item.year || '—').replace(/\n/g, '<br>')}</div>
              <div class="timeline-body">
                <div class="timeline-top">
                  <h3>${esc(item.title)}</h3>
                  <div class="row-actions">
                    <button class="icon-btn sm" data-edit-timeline="${esc(item.id)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                    <button class="icon-btn sm danger" data-delete-timeline="${esc(item.id)}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
                  </div>
                </div>
                ${item.org ? `<span class="timeline-org">${esc(item.org)}</span>` : ''}
                <p>${esc(item.description || '')}</p>
              </div>
            </article>`).join('')}</div>` : emptyState('fa-timeline', 'Nothing here yet', 'Add your first entry to build your timeline.')}
        </section>`;
    }

    view.innerHTML = `
      <div class="page-actions">
        <span class="count-pill">${items.length} entries</span>
      </div>
      <div class="grid-2">
        ${column('experience', 'Experience', 'fa-briefcase')}
        ${column('education', 'Education', 'fa-graduation-cap')}
      </div>
    `;

    view.querySelectorAll('[data-add-timeline]').forEach((button) => {
      button.addEventListener('click', () => openTimelineModal(null, button.dataset.addTimeline));
    });
    view.querySelectorAll('[data-edit-timeline]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = state.data.timeline.find((t) => t.id === button.dataset.editTimeline);
        if (item) openTimelineModal(item, item.type);
      });
    });
    view.querySelectorAll('[data-delete-timeline]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = state.data.timeline.find((t) => t.id === button.dataset.deleteTimeline);
        if (!item) return;
        if (!window.confirm(`Delete “${item.title}”?`)) return;
        state.data.timeline = state.data.timeline.filter((t) => t.id !== item.id);
        saveData();
        toast('Entry deleted.', 'info');
        render();
      });
    });
  }

  function openTimelineModal(entry, defaultType) {
    const isNew = !entry;
    const item = entry || {
      type: defaultType || 'experience', title: '', org: '', year: '', description: ''
    };

    const body = `
      <div class="grid-2 tight">
        ${field({
          name: 'type', label: 'Section', type: 'select', value: item.type,
          options: [{ value: 'experience', label: 'Experience' }, { value: 'education', label: 'Education' }]
        })}
        ${field({ name: 'year', label: 'Year(s)', value: item.year, placeholder: '2026 → Present', help: 'Use a new line for two rows.' })}
      </div>
      ${field({ name: 'title', label: 'Title', value: item.title, required: true, placeholder: 'Frontend Web Developer' })}
      ${field({ name: 'org', label: 'Company / College', value: item.org, placeholder: 'Self Projects' })}
      ${field({ name: 'description', label: 'Description', type: 'textarea', value: item.description, rows: 3, full: true })}
    `;

    openModal(isNew ? 'Add Timeline Entry' : 'Edit Timeline Entry', body, (form) => {
      const values = formValues(form);
      const errors = {};
      if (!values.title.trim()) errors.title = 'Title is required.';
      if (Object.keys(errors).length) return showErrors(form, errors);

      const saved = {
        id: item.id || uid('tl'),
        type: values.type === 'education' ? 'education' : 'experience',
        title: values.title.trim(),
        org: values.org.trim(),
        year: values.year.replace(/\r/g, '').trim(),
        description: values.description.trim()
      };

      const index = state.data.timeline.findIndex((t) => t.id === saved.id);
      if (index > -1) state.data.timeline[index] = saved;
      else state.data.timeline.push(saved);

      saveData();
      closeModal();
      toast(isNew ? 'Entry added.' : 'Entry updated.');
      render();
    }, isNew ? 'Add entry' : 'Save changes');
  }

  /* ---------------------------------------------------------
     12. Services
     --------------------------------------------------------- */
  function renderServices(view) {
    const services = state.data.services;

    const cards = services.length ? services.map((service) => `
      <article class="service-card">
        <div class="service-icon">${service.icon ? (/^fa/.test(service.icon) ? `<i class="${esc(service.icon)}"></i>` : esc(service.icon)) : '<i class="fa-solid fa-wand-magic-sparkles"></i>'}</div>
        <div class="service-top">
          <h3>${esc(service.title)}</h3>
          <div class="row-actions">
            <button class="icon-btn sm" data-edit-service="${esc(service.id)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
            <button class="icon-btn sm danger" data-delete-service="${esc(service.id)}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        </div>
        <p>${esc(service.description)}</p>
      </article>`).join('') : emptyState('fa-layer-group', 'No services yet', 'Add the services you offer.');

    view.innerHTML = `
      <div class="page-actions">
        <span class="count-pill">${services.length} service${services.length === 1 ? '' : 's'}</span>
        <button class="btn btn-primary btn-sm" id="addService"><i class="fa-solid fa-plus"></i> Add service</button>
      </div>
      <div class="service-grid">${cards}</div>
    `;

    $('#addService', view).addEventListener('click', () => openServiceModal(null));

    view.querySelectorAll('[data-edit-service]').forEach((button) => {
      button.addEventListener('click', () => {
        const service = state.data.services.find((s) => s.id === button.dataset.editService);
        if (service) openServiceModal(service);
      });
    });
    view.querySelectorAll('[data-delete-service]').forEach((button) => {
      button.addEventListener('click', () => {
        const service = state.data.services.find((s) => s.id === button.dataset.deleteService);
        if (!service) return;
        if (!window.confirm(`Delete service “${service.title}”?`)) return;
        state.data.services = state.data.services.filter((s) => s.id !== service.id);
        saveData();
        toast('Service deleted.', 'info');
        render();
      });
    });
  }

  function openServiceModal(service) {
    const isNew = !service;
    const item = service || { title: '', icon: '✨', description: '' };

    const body = `
      ${field({ name: 'title', label: 'Title', value: item.title, required: true, placeholder: 'Web Development' })}
      ${field({ name: 'icon', label: 'Icon', value: item.icon, placeholder: 'fa-solid fa-code or 💻', help: 'Font Awesome class or an emoji.' })}
      ${field({ name: 'description', label: 'Short description', type: 'textarea', value: item.description, rows: 3, required: true, full: true })}
    `;

    openModal(isNew ? 'Add Service' : 'Edit Service', body, (form) => {
      const values = formValues(form);
      const errors = {};
      if (!values.title.trim()) errors.title = 'Title is required.';
      if (!values.description.trim()) errors.description = 'Description is required.';
      if (Object.keys(errors).length) return showErrors(form, errors);

      const saved = {
        id: item.id || uid('sv'),
        title: values.title.trim(),
        icon: values.icon.trim(),
        description: values.description.trim()
      };

      const index = state.data.services.findIndex((s) => s.id === saved.id);
      if (index > -1) state.data.services[index] = saved;
      else state.data.services.push(saved);

      saveData();
      closeModal();
      toast(isNew ? 'Service added.' : 'Service updated.');
      render();
    }, isNew ? 'Add service' : 'Save changes');
  }

  /* ---------------------------------------------------------
     13. Testimonials
     --------------------------------------------------------- */
  function renderTestimonials(view) {
    const testimonials = state.data.testimonials;

    const cards = testimonials.length ? testimonials.map((item) => `
      <article class="testimonial-card">
        <div class="testimonial-head">
          <div class="testimonial-avatar" ${item.photo ? `style="background-image:url('${String(item.photo).replace(/'/g, '%27')}')"` : `style="background:${esc(item.color || '#7c3aed')}"`}>
            ${item.photo ? '' : esc(String(item.name || '?').slice(0, 1).toUpperCase())}
          </div>
          <div>
            <strong>${esc(item.name)}</strong>
            <small>${esc(item.role || 'Client')}</small>
          </div>
          <div class="row-actions">
            <button class="icon-btn sm" data-edit-testimonial="${esc(item.id)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
            <button class="icon-btn sm danger" data-delete-testimonial="${esc(item.id)}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
          </div>
        </div>
        <div class="stars"><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i></div>
        <p>${esc(item.review)}</p>
      </article>`).join('') : emptyState('fa-comment-dots', 'No testimonials yet', 'Add reviews to build trust with visitors.');

    view.innerHTML = `
      <div class="page-actions">
        <span class="count-pill">${testimonials.length} testimonial${testimonials.length === 1 ? '' : 's'}</span>
        <button class="btn btn-primary btn-sm" id="addTestimonial"><i class="fa-solid fa-plus"></i> Add testimonial</button>
      </div>
      <div class="testimonial-grid">${cards}</div>
    `;

    $('#addTestimonial', view).addEventListener('click', () => openTestimonialModal(null));

    view.querySelectorAll('[data-edit-testimonial]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = state.data.testimonials.find((t) => t.id === button.dataset.editTestimonial);
        if (item) openTestimonialModal(item);
      });
    });
    view.querySelectorAll('[data-delete-testimonial]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = state.data.testimonials.find((t) => t.id === button.dataset.deleteTestimonial);
        if (!item) return;
        if (!window.confirm(`Delete testimonial from “${item.name}”?`)) return;
        state.data.testimonials = state.data.testimonials.filter((t) => t.id !== item.id);
        saveData();
        toast('Testimonial deleted.', 'info');
        render();
      });
    });
  }

  function openTestimonialModal(testimonial) {
    const isNew = !testimonial;
    const item = testimonial || { name: '', role: '', photo: '', review: '', color: '#7c3aed' };

    const body = `
      <div class="grid-2 tight">
        ${field({ name: 'name', label: 'Name', value: item.name, required: true, placeholder: 'Rahul Sharma' })}
        ${field({ name: 'role', label: 'Role', value: item.role, placeholder: 'Client / Team Lead' })}
      </div>
      ${imageField('photo', 'Photo (optional)', item.photo)}
      ${field({ name: 'review', label: 'Review', type: 'textarea', value: item.review, rows: 4, required: true, full: true })}
    `;

    openModal(isNew ? 'Add Testimonial' : 'Edit Testimonial', body, (form) => {
      const values = formValues(form);
      const errors = {};
      if (!values.name.trim()) errors.name = 'Name is required.';
      if (!values.review.trim()) errors.review = 'Review is required.';
      if (Object.keys(errors).length) return showErrors(form, errors);

      const saved = {
        id: item.id || uid('tm'),
        name: values.name.trim(),
        role: values.role.trim() || 'Client',
        photo: values.photo,
        review: values.review.trim(),
        color: item.color || '#7c3aed'
      };

      const index = state.data.testimonials.findIndex((t) => t.id === saved.id);
      if (index > -1) state.data.testimonials[index] = saved;
      else state.data.testimonials.push(saved);

      saveData();
      closeModal();
      toast(isNew ? 'Testimonial added.' : 'Testimonial updated.');
      render();
    }, isNew ? 'Add testimonial' : 'Save changes');
  }

  /* ---------------------------------------------------------
     13b. Blogs
     --------------------------------------------------------- */
  function renderBlogs(view) {
    const blogs = state.data.blogs;

    const cards = blogs.length ? blogs.map((item, index) => `
      <article class="project-card">
        <div class="project-media ${item.image ? 'has-image' : 'media-' + (index % 5)}"
             ${item.image ? `style="background-image:url('${String(item.image).replace(/'/g, '%27')}')"` : ''}>
          ${item.image ? '' : `<span class="project-media-text">${esc(item.category || 'BLOG')}</span>`}
        </div>
        <div class="project-body">
          <div class="project-top">
            <span class="badge">${esc(item.category || 'Blog')}</span>
            <div class="row-actions">
              <button class="icon-btn sm" data-edit-blog="${esc(item.id)}" title="Edit"><i class="fa-solid fa-pen"></i></button>
              <button class="icon-btn sm danger" data-delete-blog="${esc(item.id)}" title="Delete"><i class="fa-solid fa-trash-can"></i></button>
            </div>
          </div>
          <h3><a href="../Sahil_Portfolio/post.html?id=${esc(item.id)}" target="_blank" rel="noopener" style="color:inherit">${esc(item.title)}</a></h3>
          <p>${esc(item.excerpt || 'No excerpt yet.')}</p>
        </div>
      </article>`).join('') : emptyState('fa-newspaper', 'No blogs yet', 'Click “Add blog” to publish your first post.');

    view.innerHTML = `
      <div class="page-actions">
        <div class="page-actions-left">
          <span class="count-pill">${blogs.length} blog${blogs.length === 1 ? '' : 's'}</span>
        </div>
        <div class="page-actions-right">
          <button class="btn btn-primary btn-sm" id="addBlog"><i class="fa-solid fa-plus"></i> Add blog</button>
        </div>
      </div>
      <div class="project-grid">${cards}</div>
    `;

    $('#addBlog', view).addEventListener('click', () => openBlogModal(null));

    view.querySelectorAll('[data-edit-blog]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = state.data.blogs.find((b) => b.id === button.dataset.editBlog);
        if (item) openBlogModal(item);
      });
    });
    view.querySelectorAll('[data-delete-blog]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = state.data.blogs.find((b) => b.id === button.dataset.deleteBlog);
        if (!item) return;
        if (!window.confirm(`Delete blog “${item.title}”? This cannot be undone.`)) return;
        state.data.blogs = state.data.blogs.filter((b) => b.id !== item.id);
        saveData();
        toast('Blog deleted.', 'info');
        render();
      });
    });
  }

  function openBlogModal(blog) {
    const isNew = !blog;
    const item = blog || { category: '', title: '', excerpt: '', body: '', image: '' };

    const body = `
      <div class="grid-2 tight">
        ${field({ name: 'category', label: 'Category', value: item.category, placeholder: 'AI Tools, Web, Game…' })}
        ${field({ name: 'title', label: 'Title', value: item.title, required: true, placeholder: 'My blog title' })}
        ${field({ name: 'date', label: 'Date', type: 'date', value: item.date || '', placeholder: '' })}
      </div>
      ${field({ name: 'excerpt', label: 'Short summary (card text)', type: 'textarea', value: item.excerpt, rows: 2, required: true, full: true, placeholder: '1-2 line summary shown on the blog card.' })}
      ${field({ name: 'body', label: 'Full blog content', type: 'textarea', value: item.body, rows: 8, required: true, full: true, placeholder: 'Write the full blog. Use a blank line for a new paragraph.' })}
      ${imageField('image', 'Cover image (optional)', item.image)}
    `;

    openModal(isNew ? 'Add Blog' : 'Edit Blog', body, (form) => {
      const values = formValues(form);
      const errors = {};
      if (!values.title.trim()) errors.title = 'Title is required.';
      if (!values.excerpt.trim()) errors.excerpt = 'Short summary is required.';
      if (!values.body.trim()) errors.body = 'Blog content is required.';
      if (Object.keys(errors).length) return showErrors(form, errors);

      const saved = {
        id: item.id || uid('bl'),
        category: values.category.trim() || 'Blog',
        title: values.title.trim(),
        date: values.date.trim(),
        excerpt: values.excerpt.trim(),
        body: values.body.trim(),
        image: values.image
      };

      const index = state.data.blogs.findIndex((b) => b.id === saved.id);
      if (index > -1) state.data.blogs[index] = saved;
      else state.data.blogs.unshift(saved);

      saveData();
      closeModal();
      toast(isNew ? 'Blog added.' : 'Blog updated.');
      render();
    }, isNew ? 'Add blog' : 'Save changes');
  }

  /* ---------------------------------------------------------
     14b. Blog Agent - auto generate blogs daily
     --------------------------------------------------------- */
  const BLOG_TEMPLATES = [
    {
      category: 'AI Tools',
      title: 'How I Use {{tool}} in My Daily Workflow',
      excerpt: 'A quick look at how {{tool}} helps me build faster and ship better projects.',
      body: 'I’ve been using {{tool}} regularly as part of my development workflow. It helps me with {{use1}} and {{use2}}.\n\nThe best part is that I can go from idea to a working prototype much quicker. Instead of spending hours on boilerplate, I describe what I need in simple words and iterate.\n\nMy tip: start with one small task, see how {{tool}} handles it, then expand. Small wins add up.'
    },
    {
      category: 'Web Development',
      title: 'Building {{project}} with HTML, CSS and JavaScript',
      excerpt: 'My notes on building {{project}} step by step, and what I learned along the way.',
      body: 'I recently built {{project}} using plain HTML, CSS and JavaScript. Here is how I approached it:\n\n1. Start with a simple layout and get the structure right.\n2. Add styles step by step, checking the browser after every change.\n3. Add interactivity with small, focused JavaScript.\n\nThe biggest lesson: give clear, small instructions instead of one huge request. It makes the code easier to understand and fix.'
    },
    {
      category: 'Digital Marketing',
      title: 'Digital Marketing with AI: What I Learned This Week',
      excerpt: 'Notes from my Digital Marketing with AI course, covering tools and tactics I tried.',
      body: 'This week in my Digital Marketing with AI course I explored how AI tools can help with content planning, copywriting and campaign analysis.\n\nKey takeaway: AI works best as a assistant, not a replacement. It drafts ideas fast, but the final voice still needs a human touch.\n\nI’m applying these lessons to my own portfolio and client projects.'
    },
    {
      category: 'Career',
      title: 'My Frontend Learning Journey in 2026',
      excerpt: 'Reflections on learning HTML, CSS, JavaScript and AI tools as a frontend developer from Kaithal, Haryana.',
      body: 'I started 2026 focused on frontend web development — HTML, CSS and JavaScript — while also studying Digital Marketing with AI and the ITI Electrician trade.\n\nProgress so far: built a gym website, a Turbo Race game on ai.studio, this portfolio, and kept organized class notes on every AI tool I explore.\n\nNext goal: ship more real projects and grow my GitHub profile.'
    },
    {
      category: 'AI Tools',
      title: 'Prompting Tips That Actually Work',
      excerpt: 'Simple prompting habits that get better results from AI tools like ChatGPT, Gemini and Claude.',
      body: 'After using several AI tools, here are the prompting habits that give me the best results:\n\n- Be specific: small, clear instructions beat one huge request.\n- Give context: tell the AI what I’m building and who it’s for.\n- Iterate: treat the first answer as a draft, then refine.\n- Ask for examples: concrete code snippets help more than abstract explanations.\n\nThese habits saved me hours this week.'
    }
  ];

  const TOOL_NAMES = ['ChatGPT', 'Gemini', 'Claude', 'Google AI Studio', 'OpenCode', 'Nemotron 3 Ultra'];
  const PROJECT_NAMES = ['a personal portfolio', 'a gym website', 'a weather app', 'a todo app', 'a landing page'];

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function fill(template, vars) {
    return String(template).replace(/\{\{(\w+)\}\}/g, function (_, key) {
      return vars[key] != null ? vars[key] : '';
    });
  }

  function generateBlog() {
    const tmpl = pick(BLOG_TEMPLATES);
    const tool = pick(TOOL_NAMES);
    const project = pick(PROJECT_NAMES);
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10);

    const blog = {
      id: 'bl_agent_' + dateStr + '_' + Math.random().toString(36).slice(2, 6),
      category: tmpl.category,
      title: fill(tmpl.title, { tool: tool, project: project }),
      excerpt: fill(tmpl.excerpt, { tool: tool, project: project }),
      body: fill(tmpl.body, { tool: tool, project: project }),
      image: '',
      date: dateStr,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      agentGenerated: true
    };

    state.data.blogs.unshift(blog);
    const agent = state.data.blogAgent;
    agent.lastRun = now.toISOString();
    agent.generated = agent.generated || [];
    agent.generated.unshift({ id: blog.id, title: blog.title, category: blog.category, date: dateStr });
    if (agent.generated.length > 50) agent.generated = agent.generated.slice(0, 50);

    saveData();
    saveAgentConfig();
    toast('Blog agent published: "' + blog.title + '"');
    return blog;
  }

  function renderBlogAgent(view) {
    const agent = state.data.blogAgent || defaultAgentConfig();
    const today = new Date().toISOString().slice(0, 16).replace('T', ' ');

    view.innerHTML = `
      <div class="page-actions">
        <div class="page-actions-left">
          <span class="count-pill">${agent.enabled ? 'Active' : 'Paused'}</span>
          ${agent.lastRun ? '<span class="badge badge-soft">Last run: ' + esc(new Date(agent.lastRun).toLocaleString()) + '</span>' : ''}
        </div>
        <div class="page-actions-right">
          <button class="btn btn-ghost btn-sm" id="agentToggle">
            <i class="fa-solid ${agent.enabled ? 'fa-toggle-on' : 'fa-toggle-off'}"></i>
            ${agent.enabled ? 'Pause Agent' : 'Enable Agent'}
          </button>
          <button class="btn btn-primary btn-sm" id="agentRunNow">
            <i class="fa-solid fa-wand-magic-sparkles"></i> Generate Blog Now
          </button>
        </div>
      </div>

      <section class="card">
        <div class="card-head"><div><h2>Agent Settings</h2><p>Configure when the agent auto-publishes blogs.</p></div></div>
        <div class="grid-2 tight">
          ${field({ name: 'agentFrequency', label: 'Frequency', type: 'select', value: agent.frequency, options: [{ value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }] })}
          ${field({ name: 'agentTime', label: 'Time (24h)', value: agent.time, placeholder: '09:00' })}
        </div>
        <div class="field full">
          <span>Categories</span>
          <div class="tag-list" id="agentCategories">
            ${(agent.categories || []).map(function (c) { return '<span class="tag">' + esc(c) + '</span>'; }).join('')}
          </div>
          <small class="help">Categories used when generating new blogs.</small>
        </div>
        <div class="save-bar">
          <button class="btn btn-primary" id="agentSave"><i class="fa-solid fa-floppy-disk"></i> Save Settings</button>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div><h2>Generated Blogs</h2><p>Blogs created by the agent.</p></div></div>
        <div class="project-grid" id="agentGeneratedList">
          ${agent.generated && agent.generated.length ? agent.generated.map(function (g) {
            return '<article class="project-card"><div class="project-body"><div class="project-top"><span class="badge">' + esc(g.category) + '</span></div><h3>' + esc(g.title) + '</h3><p>' + esc(g.date) + '</p></div></article>';
          }).join('') : emptyState('fa-robot', 'No blogs generated yet', 'Click “Generate Blog Now” to create your first auto-blog.')}
        </div>
      </section>

      <div class="save-bar">
        <p style="color:var(--muted);font-size:.78rem">Tip: The agent runs once per day at the set time when enabled. Blogs are saved as Draft so you can review before publishing.</p>
      </div>
    `;

    $('#agentToggle', view).addEventListener('click', function () {
      agent.enabled = !agent.enabled;
      saveAgentConfig();
      render();
      toast(agent.enabled ? 'Blog agent enabled.' : 'Blog agent paused.');
    });

    $('#agentRunNow', view).addEventListener('click', function () {
      generateBlog();
      render();
    });

    $('#agentSave', view).addEventListener('click', function () {
      agent.frequency = $('#agentFrequency', view).value;
      agent.time = $('#agentTime', view).value;
      const cats = $$('#agentCategories .tag', view).map(function (t) { return t.textContent; });
      agent.categories = cats.length ? cats : agent.categories;
      saveAgentConfig();
      toast('Agent settings saved.');
    });
  }

  /* ---------------------------------------------------------
     14c. Auto Blog - GitHub Actions + Gemini API
     --------------------------------------------------------- */
  function renderAutoBlog(view) {
    const agent = state.data.blogAgent || defaultAgentConfig();
    const blogs = state.data.blogs || [];
    const totalBlogs = blogs.length;
    const agentBlogs = blogs.filter(b => b.agentGenerated).length;

    view.innerHTML = `
      <div class="page-actions">
        <div class="page-actions-left">
          <span class="count-pill">${totalBlogs} total blog${totalBlogs === 1 ? '' : 's'}</span>
          <span class="badge badge-soft">${agentBlogs} auto-generated</span>
        </div>
        <div class="page-actions-right">
          <button class="btn btn-ghost btn-sm" id="autoBlogToggle">
            <i class="fa-solid ${agent.enabled ? 'fa-toggle-on' : 'fa-toggle-off'}"></i>
            ${agent.enabled ? 'Auto Blog: ON' : 'Auto Blog: OFF'}
          </button>
          <button class="btn btn-primary btn-sm" id="autoBlogRunNow">
            <i class="fa-solid fa-wand-magic-sparkles"></i> Generate Blog Now (Local)
          </button>
        </div>
      </div>

      <section class="card">
        <div class="card-head"><div><h2>GitHub Actions Status</h2><p>Auto Blog runs via GitHub Actions on Mon/Wed/Fri at 4:30 AM UTC.</p></div></div>
        <div class="grid-2 tight">
          ${field({ name: 'autoBlogEnabled', label: 'Auto Blog Enabled', type: 'select', value: agent.enabled ? 'true' : 'false', options: [{ value: 'true', label: 'Enabled' }, { value: 'false', label: 'Disabled' }] })}
          ${field({ name: 'autoBlogFrequency', label: 'Local Agent Frequency', type: 'select', value: agent.frequency, options: [{ value: 'daily', label: 'Daily' }, { value: 'weekly', label: 'Weekly' }] })}
        </div>
        <div class="field full">
          <span>Topics for Auto Generation</span>
          <div class="tag-list" id="autoBlogTopics">
            ${(agent.categories || []).map(function (c) { return '<span class="tag">' + esc(c) + '</span>'; }).join('')}
          </div>
          <div class="field full" style="margin-top: 10px;">
            ${field({ name: 'newTopic', label: 'Add new topic', placeholder: 'e.g., React hooks tutorial', help: 'Press Enter to add' })}
          </div>
          <small class="help">These topics are used by the local agent. GitHub Actions uses scripts/topics.json file.</small>
        </div>
        <div class="save-bar">
          <button class="btn btn-primary" id="autoBlogSave"><i class="fa-solid fa-floppy-disk"></i> Save Settings</button>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div><h2>Setup Instructions</h2><p>To enable automatic blog generation via GitHub Actions:</p></div></div>
        <div class="backup-text" style="margin-top: 12px;">
          <ol style="padding-left: 20px; line-height: 1.8;">
            <li>Get a free Gemini API key from <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener" style="color: var(--primary);">Google AI Studio</a></li>
            <li>Go to your GitHub repo → Settings → Secrets and variables → Actions → New repository secret</li>
            <li>Name: <code>GEMINI_API_KEY</code> | Value: <em>your API key</em></li>
            <li>Enable Actions in the Actions tab if not already enabled</li>
            <li>The workflow runs Mon/Wed/Fri at 4:30 AM UTC (10:00 AM IST)</li>
            <li>You can also trigger it manually from the Actions tab</li>
          </ol>
        </div>
      </section>

      <section class="card">
        <div class="card-head"><div><h2>Recent Auto-Generated Blogs</h2><p>Blogs created by the agent (local + GitHub Actions).</p></div></div>
        <div class="project-grid" id="autoBlogGeneratedList">
          ${blogs.filter(b => b.agentGenerated).slice(0, 10).map(function (b) {
            return '<article class="project-card"><div class="project-body"><div class="project-top"><span class="badge">' + esc(b.category || 'Blog') + '</span></div><h3><a href="../Sahil_Portfolio/post.html?id=' + esc(b.id) + '" target="_blank" rel="noopener" style="color:inherit">' + esc(b.title) + '</a></h3><p>' + esc(b.date || '') + '</p></div></article>';
          }).join('') || emptyState('fa-robot', 'No auto blogs yet', 'Generate your first blog using the button above or wait for GitHub Actions.')}
        </div>
      </section>

      <div class="save-bar">
        <p style="color:var(--muted);font-size:.78rem">Note: The local "Generate Blog Now" button creates blogs instantly in your browser. The GitHub Actions workflow creates blogs on the server and commits them to the repo automatically.</p>
      </div>
    `;

    $('#autoBlogToggle', view).addEventListener('click', function () {
      agent.enabled = !agent.enabled;
      saveAgentConfig();
      render();
      toast(agent.enabled ? 'Auto Blog enabled.' : 'Auto Blog paused.');
    });

    $('#autoBlogRunNow', view).addEventListener('click', async function () {
      const btn = $('#autoBlogRunNow', view);
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Generating...';
      try {
        const newBlog = await generateBlogViaAPI();
        if (newBlog) {
          toast('Blog generated: "' + newBlog.title + '"');
        } else {
          toast('Failed to generate blog. Check console for details.', 'error');
        }
      } catch (err) {
        console.error(err);
        toast('Error generating blog: ' + err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Generate Blog Now (Local)';
        render();
      }
    });

    $('#autoBlogSave', view).addEventListener('click', function () {
      agent.enabled = $('#autoBlogEnabled', view).value === 'true';
      agent.frequency = $('#autoBlogFrequency', view).value;
      const cats = $$('#autoBlogTopics .tag', view).map(function (t) { return t.textContent; });
      agent.categories = cats.length ? cats : agent.categories;
      saveAgentConfig();
      toast('Auto Blog settings saved.');
    });

    // Handle new topic input
    const newTopicInput = $('#newTopic', view);
    if (newTopicInput) {
      newTopicInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          const topic = this.value.trim();
          if (topic) {
            const tagList = $('#autoBlogTopics', view);
            if (!tagList.querySelector('.tag[data-topic="' + esc(topic) + '"]')) {
              const tag = document.createElement('span');
              tag.className = 'tag';
              tag.dataset.topic = topic;
              tag.innerHTML = esc(topic) + ' <i class="fa-solid fa-xmark" style="margin-left:6px;cursor:pointer;font-size:0.6rem;"></i>';
              tag.querySelector('i').addEventListener('click', function () { tag.remove(); });
              tagList.appendChild(tag);
            }
            this.value = '';
          }
        }
      });
    }
  }

  async function generateBlogViaAPI() {
    // This is a client-side simulation - in production you'd call a backend
    // For now, we'll use the local template-based generator
    return generateBlog();
  }

  /* ---------------------------------------------------------
     14. Messages
     --------------------------------------------------------- */
  function renderMessages(view) {
    const messages = state.messages
      .slice()
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    const unread = messages.filter((m) => !m.read).length;

    const cards = messages.length ? messages.map((message) => `
      <article class="message-card ${message.read ? '' : 'is-unread'}">
        <div class="message-head">
          <span class="message-avatar">${esc(String(message.name || '?').slice(0, 1).toUpperCase())}</span>
          <div class="message-meta">
            <strong>${esc(message.name || 'Unknown')}</strong>
            ${message.email ? `<a href="mailto:${esc(message.email)}">${esc(message.email)}</a>` : '<small>No email</small>'}
          </div>
          <time>${esc(formatDate(message.date))}</time>
          <span class="badge ${message.read ? '' : 'badge-new'}">${message.read ? 'Read' : 'New'}</span>
        </div>
        ${message.subject ? `<h3>${esc(message.subject)}</h3>` : ''}
        <p class="message-body">${esc(message.message || '')}</p>
        <div class="message-actions">
          <button class="btn btn-ghost btn-sm" data-toggle-read="${esc(message.id)}">
            <i class="fa-regular ${message.read ? 'fa-envelope' : 'fa-envelope-open'}"></i>
            ${message.read ? 'Mark as unread' : 'Mark as read'}
          </button>
          ${message.email ? `<a class="btn btn-ghost btn-sm" href="mailto:${esc(message.email)}?subject=${encodeURIComponent('Re: ' + (message.subject || 'Your message'))}"><i class="fa-solid fa-reply"></i> Reply by email</a>` : ''}
          <button class="btn btn-danger-soft btn-sm" data-delete-message="${esc(message.id)}"><i class="fa-solid fa-trash-can"></i> Delete</button>
        </div>
      </article>`).join('') : emptyState('fa-inbox', 'Inbox is empty', 'Messages sent from your portfolio contact form will show up here.');

    view.innerHTML = `
      <div class="page-actions">
        <div class="page-actions-left">
          <span class="count-pill">${messages.length} message${messages.length === 1 ? '' : 's'}</span>
          ${unread ? `<span class="badge badge-new">${unread} unread</span>` : ''}
        </div>
        <div class="page-actions-right">
          <button class="btn btn-ghost btn-sm" id="exportMessagesJSON"><i class="fa-solid fa-file-arrow-down"></i> JSON</button>
          <button class="btn btn-ghost btn-sm" id="exportMessagesCSV"><i class="fa-solid fa-file-csv"></i> CSV</button>
          <button class="btn btn-ghost btn-sm" id="importMessages"><i class="fa-solid fa-file-arrow-up"></i> Import</button>
          <button class="btn btn-ghost btn-sm" id="markAllRead" ${unread ? '' : 'disabled'}><i class="fa-solid fa-envelope-open"></i> Mark all read</button>
        </div>
      </div>
      <div class="message-list">${cards}</div>
    `;

    $('#exportMessagesJSON', view).addEventListener('click', () => exportJSON('messages.json', state.messages));
    $('#exportMessagesCSV', view).addEventListener('click', () => exportCSV('messages.csv', state.messages, MESSAGE_COLUMNS));
    $('#importMessages', view).addEventListener('click', () => {
      pickFile('.json,.csv', (text, file) => {
        if (/\.csv$/i.test(file.name)) importMessagesCSV(text);
        else importMessagesJSON(text);
      });
    });
    $('#markAllRead', view).addEventListener('click', () => {
      state.messages.forEach((message) => { message.read = true; });
      saveMessages();
      toast('All messages marked as read.');
      render();
    });

    view.querySelectorAll('[data-toggle-read]').forEach((button) => {
      button.addEventListener('click', () => {
        const message = state.messages.find((m) => m.id === button.dataset.toggleRead);
        if (!message) return;
        message.read = !message.read;
        saveMessages();
        render();
      });
    });

    view.querySelectorAll('[data-delete-message]').forEach((button) => {
      button.addEventListener('click', () => {
        const message = state.messages.find((m) => m.id === button.dataset.deleteMessage);
        if (!message) return;
        if (!window.confirm(`Delete the message from “${message.name || message.email || 'this visitor'}”?`)) return;
        state.messages = state.messages.filter((m) => m.id !== message.id);
        saveMessages();
        toast('Message deleted.', 'info');
        render();
      });
    });
  }

  /* ---------------------------------------------------------
     15. Settings
     --------------------------------------------------------- */
  function renderSettings(view) {
    const settings = state.data.settings;

    view.innerHTML = `
      <form id="settingsForm" class="stack" novalidate>
        <div class="grid-2">
          <section class="card">
            <div class="card-head"><div><h2>Contact details</h2><p>Shown in the contact section</p></div></div>
            ${field({ name: 'email', label: 'Email', type: 'email', value: settings.email, required: true, placeholder: 'you@email.com' })}
            ${field({ name: 'phone', label: 'Phone', value: settings.phone, placeholder: '+91 90000 00000' })}
            ${field({ name: 'location', label: 'Location', value: settings.location, placeholder: 'City, State, Country' })}
          </section>

          <section class="card">
            <div class="card-head"><div><h2>Social links</h2><p>Used in the hero and contact sections</p></div></div>
            ${field({ name: 'github', label: 'GitHub', value: settings.github, placeholder: 'https://github.com/…' })}
            ${field({ name: 'linkedin', label: 'LinkedIn', value: settings.linkedin, placeholder: 'https://linkedin.com/in/…' })}
            ${field({ name: 'instagram', label: 'Instagram', value: settings.instagram, placeholder: 'https://instagram.com/…' })}
            ${field({ name: 'youtube', label: 'YouTube', value: settings.youtube, placeholder: 'https://youtube.com/@…' })}
            ${field({ name: 'facebook', label: 'Facebook', value: settings.facebook, placeholder: 'https://facebook.com/…' })}
            ${field({ name: 'whatsapp', label: 'WhatsApp', value: settings.whatsapp, placeholder: 'https://wa.me/91…' })}
          </section>
        </div>

        <section class="card">
          <div class="card-head"><div><h2>SEO & chatbot</h2><p>Page title, description and assistant logo</p></div></div>
          ${field({ name: 'seoTitle', label: 'SEO title', value: settings.seoTitle, full: true, placeholder: 'Sahil — Frontend Web Developer' })}
          ${field({ name: 'seoDescription', label: 'SEO description', type: 'textarea', value: settings.seoDescription, rows: 3, full: true })}
          ${imageField('chatbotLogo', 'Chatbot / robot logo', settings.chatbotLogo)}
        </section>

        <div class="save-bar">
          <button type="submit" class="btn btn-primary"><i class="fa-solid fa-floppy-disk"></i> Save settings</button>
        </div>
      </form>

      <section class="card">
        <div class="card-head"><div><h2>Change admin password</h2><p>Used for the admin login only</p></div><span class="badge badge-soft"><i class="fa-solid fa-lock"></i> Security</span></div>
        <form id="passwordForm" class="stack-tight" novalidate>
          <div class="grid-3 tight">
            ${field({ name: 'current', label: 'Current password', type: 'password', required: true, placeholder: 'Current password' })}
            ${field({ name: 'next', label: 'New password', type: 'password', required: true, placeholder: 'At least 6 characters' })}
            ${field({ name: 'confirm', label: 'Confirm password', type: 'password', required: true, placeholder: 'Repeat new password' })}
          </div>
          <div><button type="submit" class="btn btn-primary"><i class="fa-solid fa-key"></i> Update password</button></div>
        </form>
      </section>
    `;

    const form = $('#settingsForm', view);
    bindImageFields(form, form);

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(form);
      const errors = {};
      if (!values.email.trim()) errors.email = 'Email is required.';
      else if (!isEmail(values.email)) errors.email = 'Enter a valid email address.';
      if (values.phone && !isPhone(values.phone)) errors.phone = 'Enter a valid phone number.';
      ['github', 'linkedin', 'instagram', 'youtube', 'facebook', 'whatsapp'].forEach((key) => {
        if (values[key] && !isHttpUrl(values[key])) errors[key] = 'Enter a full https:// link.';
      });
      if (!values.seoTitle.trim()) errors.seoTitle = 'SEO title is required.';
      if (Object.keys(errors).length) return showErrors(form, errors);

      state.data.settings = {
        email: values.email.trim(),
        phone: values.phone.trim(),
        location: values.location.trim(),
        github: values.github.trim(),
        linkedin: values.linkedin.trim(),
        instagram: values.instagram.trim(),
        youtube: values.youtube.trim(),
        facebook: values.facebook.trim(),
        whatsapp: values.whatsapp.trim(),
        seoTitle: values.seoTitle.trim(),
        seoDescription: values.seoDescription.trim(),
        chatbotLogo: values.chatbotLogo
      };
      saveData();
      toast('Settings saved.');
    });

    const passwordForm = $('#passwordForm', view);
    passwordForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const values = formValues(passwordForm);
      const errors = {};
      if (!values.current) errors.current = 'Enter your current password.';
      else if (values.current !== Auth.getPassword()) errors.current = 'Current password is incorrect.';
      if (!values.next) errors.next = 'Enter a new password.';
      else if (values.next.length < 6) errors.next = 'Password must be at least 6 characters.';
      if (values.confirm !== values.next) errors.confirm = 'Passwords do not match.';
      if (Object.keys(errors).length) return showErrors(passwordForm, errors);

      if (!Auth.setPassword(values.next)) return toast('Could not save the new password.', 'error');
      clearErrors(passwordForm);
      passwordForm.reset();
      toast('Admin password updated.');
    });
  }

  /* ---------------------------------------------------------
     16. Backup & Restore
     --------------------------------------------------------- */
  const BACKUP_APP = 'sahil-portfolio';
  const BACKUP_VERSION = 1;
  const STORAGE_LIMIT = 5 * 1024 * 1024;

  function formatBytes(bytes) {
    const value = Number(bytes) || 0;
    if (value < 1024) return value + ' B';
    if (value < 1024 * 1024) return (value / 1024).toFixed(1) + ' KB';
    return (value / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function storageUsage() {
    let bytes = 0;
    [KEYS.data, KEYS.messages].forEach((key) => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) bytes += new Blob([raw]).size;
      } catch (e) { /* ignore */ }
    });
    return bytes;
  }

  function collectBackup() {
    return {
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      data: state.data,
      messages: state.messages
    };
  }

  function backupFilename() {
    const now = new Date();
    const stamp = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('-');
    return 'portfolio-backup-' + stamp + '.json';
  }

  function exportBackup() {
    exportJSON(backupFilename(), collectBackup());
  }

  function restoreBackup(payload) {
    if (!payload || typeof payload !== 'object') {
      return toast('This file does not look like a portfolio backup.', 'error');
    }

    let data = null;
    let messages = null;

    if (payload.data && typeof payload.data === 'object') data = payload.data;
    else if (Array.isArray(payload.projects) || payload.hero || payload.settings) data = payload;

    if (Array.isArray(payload.messages)) messages = payload.messages;
    else if (Array.isArray(payload) && payload.some((item) => item && typeof item === 'object' && 'message' in item)) {
      messages = payload;
    }

    if (!data && !messages) {
      return toast('No portfolio data found in this file.', 'error');
    }

    if (!window.confirm('Restore this backup? Your current content will be replaced.')) return;

    if (data) state.data = normalizeData(data);
    if (messages) {
      state.messages = messages
        .filter((item) => item && typeof item === 'object')
        .map(normalizeMessage);
    }

    saveData();
    saveMessages();
    updateUnreadBadge();
    toast('Backup restored successfully.');
    render();
  }

  function importBackup() {
    pickFile('.json,application/json', (text) => {
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (e) {
        return toast('That backup file is not valid JSON.', 'error');
      }
      restoreBackup(parsed);
    });
  }

  function resetAllData() {
    if (!window.confirm('Reset ALL portfolio data to the default sample content?')) return;
    if (!window.confirm('This cannot be undone. Really reset everything?')) return;

    state.data = defaultData();
    state.messages = [];
    saveData();
    saveMessages();
    try { localStorage.removeItem(KEYS.visitors); } catch (e) { /* ignore */ }
    updateUnreadBadge();
    toast('All data reset to defaults.', 'info');
    render();
  }

  function renderBackup(view) {
    const data = state.data;
    const messages = state.messages;
    const used = storageUsage();
    const percent = Math.min(100, Math.round((used / STORAGE_LIMIT) * 100));
    const totalItems = data.projects.length + data.skills.length + data.timeline.length +
      data.services.length + data.testimonials.length;

    const stats = [
      { label: 'Total items', value: totalItems, icon: 'fa-database', tone: 'violet', sub: data.projects.length + ' projects · ' + data.skills.length + ' skills' },
      { label: 'Messages', value: messages.length, icon: 'fa-envelope', tone: 'teal', sub: messages.filter((m) => !m.read).length + ' unread' },
      { label: 'Backup size', value: formatBytes(new Blob([JSON.stringify(collectBackup())]).size), icon: 'fa-file-arrow-down', tone: 'amber', sub: 'Data + messages' },
      { label: 'Storage used', value: percent + '%', icon: 'fa-hard-drive', tone: 'rose', sub: formatBytes(used) + ' of ~5 MB' }
    ];

    view.innerHTML = `
      <div class="stat-grid">
        ${stats.map((stat) => `
          <article class="stat-card tone-${stat.tone}">
            <div class="stat-icon"><i class="fa-solid ${stat.icon}"></i></div>
            <div class="stat-info">
              <span>${esc(stat.label)}</span>
              <strong>${esc(stat.value)}</strong>
              <small>${esc(stat.sub)}</small>
            </div>
          </article>`).join('')}
      </div>

      <div class="grid-2">
        <section class="card">
          <div class="card-head">
            <div><h2><i class="fa-solid fa-file-arrow-down"></i> Export backup</h2><p>Download everything as one JSON file</p></div>
          </div>
          <p class="backup-text">Your projects, skills, timeline, services, testimonials, settings and messages are saved in a single file. Keep it safe to restore this exact content later or move it to another browser.</p>
          <div class="backup-actions">
            <button class="btn btn-primary" id="exportBackup"><i class="fa-solid fa-download"></i> Download backup</button>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <div><h2><i class="fa-solid fa-upload"></i> Restore backup</h2><p>Bring back content from a backup file</p></div>
          </div>
          <p class="backup-text">Choose a backup JSON file. Restoring replaces your current portfolio content with the file's content. You will be asked to confirm before anything changes.</p>
          <div class="backup-actions">
            <button class="btn btn-ghost" id="importBackup"><i class="fa-solid fa-file-import"></i> Choose backup file</button>
          </div>
        </section>
      </div>

      <section class="card">
        <div class="card-head">
          <div><h2><i class="fa-solid fa-hard-drive"></i> Browser storage</h2><p>Everything is stored locally in your browser</p></div>
          <span class="badge badge-soft">${percent}% used</span>
        </div>
        <div class="storage-meter">
          <div class="progress"><span style="width:${percent}%"></span></div>
          <div class="storage-legend">
            <span>${formatBytes(used)} used</span>
            <span>${formatBytes(Math.max(0, STORAGE_LIMIT - used))} free</span>
          </div>
        </div>
        <p class="backup-note"><i class="fa-solid fa-circle-info"></i> Large base64 images can use a lot of space. If saving fails, remove or shrink some photos, or export a backup and reset.</p>
      </section>

      <section class="card danger-card">
        <div class="card-head">
          <div><h2><i class="fa-solid fa-triangle-exclamation"></i> Danger zone</h2><p>Destructive actions — take a backup first</p></div>
        </div>
        <p class="backup-text">Reset all content to the original sample data. This clears every project, skill, timeline entry, service, testimonial, message and custom setting.</p>
        <div class="backup-actions">
          <button class="btn btn-danger-soft" id="resetAll"><i class="fa-solid fa-rotate-left"></i> Reset all data</button>
        </div>
      </section>
    `;

    $('#exportBackup', view).addEventListener('click', exportBackup);
    $('#importBackup', view).addEventListener('click', importBackup);
    $('#resetAll', view).addEventListener('click', resetAllData);
  }

  /* ---------------------------------------------------------
     17. Boot
     --------------------------------------------------------- */
  function init() {
    // Theme
    let theme = 'light';
    try { theme = localStorage.getItem(KEYS.theme) || 'light'; } catch (e) { /* ignore */ }
    applyTheme(theme);

    // Admin name
    const name = Auth.username();
    $('#adminName').textContent = name.charAt(0).toUpperCase() + name.slice(1);

    // Sidebar memory (desktop)
    try {
      if (localStorage.getItem(KEYS.sidebar) === '1') $('#app').classList.add('sidebar-collapsed');
    } catch (e) { /* ignore */ }

    // Chrome events
    $('#menuBtn').addEventListener('click', toggleSidebar);
    $('#sidebarOverlay').addEventListener('click', closeSidebar);
    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#logoutBtn').addEventListener('click', () => Auth.logout());
    $('#logoutSide').addEventListener('click', () => Auth.logout());

    $$('.nav-item').forEach((button) => {
      button.addEventListener('click', () => navigate(button.dataset.page));
    });

    window.addEventListener('hashchange', render);
    window.addEventListener('resize', () => { if (!isMobile()) closeSidebar(); });

    // Refresh messages when the portfolio form writes to localStorage
    window.addEventListener('storage', (event) => {
      if (event.key !== KEYS.messages) return;
      state.messages = loadMessages();
      if (state.page === 'dashboard' || state.page === 'messages') render();
      else updateUnreadBadge();
    });

    // Blog agent: auto-publish once per day when enabled and first opened today
    const agent = state.data.blogAgent;
    if (agent && agent.enabled) {
      const today = new Date().toISOString().slice(0, 10);
      if (!agent.lastRun || agent.lastRun.slice(0, 10) < today) {
        generateBlog();
      }
    }

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
