/* =========================================================
   GROWMATE IT COMPANY - WEBSITE ENGINE
   File: assets/js/app.js
   ---------------------------------------------------------
   YOU DO NOT NEED TO EDIT THIS FILE.

   What it does, in order:
     1. Loads the menu   (partials/header.html)
     2. Loads the footer (partials/footer.html)
     3. Loads your data  (assets/data/projects.json, reviews.json, settings.json)
     4. Builds project showcases, case study pages, screenshot galleries and reviews
     5. Turns on the menu, animations, filters, cookie notice and contact form

   To change content, use editor.html (or edit the files in assets/data/).
   ========================================================= */

(function () {
    'use strict';

    /* ---------- Where the website lives (works on any page) ---------- */
    const SCRIPT_URL = document.currentScript ? document.currentScript.src : window.location.href;
    const ROOT = SCRIPT_URL.replace(/assets\/js\/app\.js.*$/, '');

    const STATE = { projects: [], reviews: [], settings: {} };
    const GALLERIES = [];

    /* =====================================================
       SMALL HELPERS
       ===================================================== */
    function esc(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function safeUrl(url) {
        url = String(url || '').trim();
        if (/^https?:\/\//i.test(url)) return url;
        if (url && url.indexOf(':') === -1 && url.indexOf('//') !== 0) return url;
        return '';
    }
    function domainOf(url) {
        try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
    }
    function slug(text) {
        return String(text || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    }
    function caseUrl(p) { return 'project.html?p=' + encodeURIComponent(p.id); }
    function featuredProjects() {
        const list = STATE.projects.filter(function (p) { return p.featured; });
        return list.length ? list : STATE.projects.slice(0, 1);
    }
    function findProject(id) {
        return STATE.projects.filter(function (p) { return p.id === id; })[0] || null;
    }
    function hide(el) {
        const target = el.closest('[data-hide-if-empty]') || el.closest('section');
        if (target) target.classList.add('d-none');
    }
    function checklist(items) {
        return '<ul class="check-list mb-0">' + (items || []).map(function (t) {
            return '<li>' + esc(t) + '</li>';
        }).join('') + '</ul>';
    }
    function shortLabel(label) {
        return String(label || '').replace(/\s*\(.*?\)\s*/g, ' ').trim();
    }

    /* Images can be written as one path, a list of paths, "path | caption" or { "src": "", "caption": "" } */
    function asList(v) {
        if (Array.isArray(v)) return v;
        return v ? [v] : [];
    }
    function niceName(path, p) {
        let words = String(path).split('/').pop().replace(/\.[a-z0-9]+$/i, '').split(/[-_\s]+/).filter(Boolean);
        if (words.length > 1 && p && words[0].toLowerCase() === String(p.id || '').toLowerCase()) words = words.slice(1);
        words = words.filter(function (w) { return !/^mobile$/i.test(w); });
        const text = words.join(' ');
        return text.charAt(0).toUpperCase() + text.slice(1);
    }
    function toImages(value, p) {
        const seen = {};
        const out = [];
        asList(value).forEach(function (item) {
            let src = '';
            let caption = '';
            if (item && typeof item === 'object') {
                src = item.src;
                caption = item.caption;
            } else {
                const parts = String(item || '').split('|');
                src = parts[0];
                caption = parts.slice(1).join('|');
            }
            src = String(src || '').trim();
            caption = String(caption || '').trim();
            if (!safeUrl(src) || seen[src]) return;
            seen[src] = true;
            caption = caption || niceName(src, p);
            out.push({ src: src, caption: caption, alt: p.name + ': ' + caption });
        });
        return out;
    }
    function phoneImages(p) { return toImages(p.mobileImage, p); }
    function galleryImages(p) {
        const list = toImages(p.screenshots, p);
        const cover = String(p.image || '').trim();
        if (cover && !list.some(function (s) { return s.src === cover; })) {
            list.unshift({ src: cover, caption: 'Home page', alt: p.name + ': Home page' });
        }
        return list;
    }

    function loadText(path) {
        return fetch(ROOT + path, { cache: 'no-cache' }).then(function (r) {
            if (!r.ok) throw new Error(path + ' (' + r.status + ')');
            return r.text();
        });
    }
    function loadJson(path, fallback) {
        return loadText(path).then(function (t) { return JSON.parse(t); }).catch(function (err) {
            console.error('Growmate: could not read ' + path + '. Check it for a missing comma or quote.', err);
            return fallback;
        });
    }


    /* =====================================================
       1-2. HEADER AND FOOTER
       ===================================================== */
    function loadLayout() {
        const header = document.getElementById('site-header');
        const footer = document.getElementById('site-footer');
        const jobs = [];
        if (header) jobs.push(loadText('partials/header.html').then(function (html) { header.outerHTML = html; }));
        if (footer) jobs.push(loadText('partials/footer.html').then(function (html) { footer.outerHTML = html; }));
        return Promise.all(jobs).catch(function (err) {
            console.error('Growmate: could not load header/footer. Open the site with Live Server, not by double-clicking the file.', err);
        });
    }


    /* =====================================================
       4. PROJECTS
       ===================================================== */
    function liveButton(p, cls, text) {
        const url = safeUrl(p.link);
        if (!url) return '';
        return '<a href="' + esc(url) + '" target="_blank" rel="noopener" class="' + cls + '">' +
            esc(text || 'View Live') + ' <i class="fas fa-arrow-up-right-from-square ms-1"></i></a>';
    }
    function browserFrame(src, alt, label, lazy) {
        if (!safeUrl(src)) return '';
        return '<div class="browser-frame"><div class="browser-bar"><span></span><span></span><span></span><em>' + esc(label) + '</em></div>' +
            '<img src="' + esc(safeUrl(src)) + '" alt="' + esc(alt) + '"' + (lazy ? ' loading="lazy"' : '') + ' decoding="async" width="1920" height="1200"></div>';
    }
    /* Desktop screenshot in a browser window, with the phone screenshot in front of it */
    function showcase(p, lazy, size) {
        const phone = phoneImages(p)[0];
        return '<div class="showcase-stage' + (size ? ' ' + size : '') + (phone ? ' has-phone' : '') + '">' +
            browserFrame(p.image, p.name + ' website on a computer', domainOf(p.link) || p.name, lazy) +
            (phone ? '<div class="phone-frame"><img src="' + esc(safeUrl(phone.src)) + '" alt="' + esc(p.name) + ' website on a phone"' +
                (lazy ? ' loading="lazy"' : '') + ' decoding="async" width="1080" height="2403"></div>' : '') +
            '</div>';
    }
    function projectCard(p, headingTag) {
        const h = headingTag || 'h3';
        return '<article class="project-card">' +
            '<a class="project-thumb framed" href="' + caseUrl(p) + '" aria-label="' + esc(p.name) + ' case study">' +
            (safeUrl(p.image) ? '<img src="' + esc(safeUrl(p.image)) + '" alt="' + esc(p.name) + ' screenshot" loading="lazy" decoding="async" width="1920" height="1200">' : '') +
            '</a>' +
            '<div class="project-body">' +
            '<div><span class="tag">' + esc(p.type) + '</span>' + (p.industry ? '<span class="tag light">' + esc(p.industry) + '</span>' : '') + '</div>' +
            '<' + h + '>' + esc(p.name) + '</' + h + '>' +
            '<p>' + esc(p.shortText) + '</p>' +
            '<div class="project-actions">' +
            '<a href="' + caseUrl(p) + '" class="btn btn-brand btn-sm">Case Study</a>' +
            liveButton(p, 'btn btn-outline-brand btn-sm') +
            '</div></div></article>';
    }
    function miniStats(p) {
        const list = (p.results || []).filter(function (r) { return r && r.value; }).slice(0, 3);
        if (!list.length) return '';
        return '<div class="mini-stats">' + list.map(function (r) {
            return '<div><b>' + esc(r.value) + '</b><span>' + esc(shortLabel(r.label)) + '</span></div>';
        }).join('') + '</div>';
    }

    /* Home: featured projects, shown big (every project ticked "featured") */
    function renderFeatured(el) {
        const list = featuredProjects();
        if (!list.length) { hide(el); return; }
        let h = '<div class="text-center">' +
            '<span class="eyebrow">Featured Work</span>' +
            '<h2 class="section-title">Projects we are <span>proud of</span></h2>' +
            '<p class="section-sub">Real projects we designed, built and launched, from the first idea to the live website.</p></div>';
        h += list.map(function (p, i) {
            const pills = (p.technologies || []).slice(0, 5).map(function (t) {
                return '<span><i class="fas fa-check"></i> ' + esc(t) + '</span>';
            }).join('');
            /* Picture first on phones; on computers the sides swap for every other project */
            return '<div class="row align-items-center g-5 featured-item">' +
                '<div class="col-lg-7 reveal d2' + (i % 2 ? '' : ' order-lg-2') + '">' + showcase(p, true) + '</div>' +
                '<div class="col-lg-5 reveal' + (i % 2 ? '' : ' order-lg-1') + '">' +
                '<div class="mb-2"><span class="tag">' + esc(p.type) + '</span>' + (p.industry ? '<span class="tag light">' + esc(p.industry) + '</span>' : '') + '</div>' +
                '<h3 class="featured-title">' + esc(p.name) + '</h3>' +
                '<p class="lead-lg">' + esc(p.shortText) + '</p>' +
                miniStats(p) +
                '<div class="feature-pills">' + pills + '</div>' +
                '<div class="d-flex flex-wrap gap-2">' +
                '<a href="' + caseUrl(p) + '" class="btn btn-brand">Read the Case Study</a>' +
                liveButton(p, 'btn btn-outline-light-brand', 'Visit Website') +
                '</div></div></div>';
        }).join('');
        el.innerHTML = h;
    }

    /* Grids: home "more work" and service pages */
    function renderGrid(el) {
        let items = STATE.projects.slice();
        const types = (el.getAttribute('data-types') || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean);
        if (types.length) items = items.filter(function (p) { return types.indexOf(p.type) !== -1; });
        if (el.getAttribute('data-exclude-featured') === 'true') {
            const featured = featuredProjects();
            items = items.filter(function (p) { return featured.indexOf(p) === -1; });
        }
        const limit = parseInt(el.getAttribute('data-limit') || '0', 10);
        if (limit) items = items.slice(0, limit);
        if (!items.length) { hide(el); return; }
        const col = items.length === 1 ? 'col-lg-8' : (items.length === 2 ? 'col-md-6' : 'col-md-6 col-lg-4');
        el.innerHTML = items.map(function (p, i) {
            return '<div class="' + col + ' reveal' + (i % 3 ? ' d' + (i % 3) : '') + '">' + projectCard(p) + '</div>';
        }).join('');
    }

    /* Projects page: filter buttons (made from project types) + cards */
    function renderProjectsPage(el) {
        const list = STATE.projects;
        if (!list.length) { el.innerHTML = '<p class="text-center text-muted-2">New projects coming soon.</p>'; return; }
        const types = [];
        list.forEach(function (p) { if (p.type && types.indexOf(p.type) === -1) types.push(p.type); });

        let html = (types.length > 1 ? '<div class="filter-bar" role="group" aria-label="Filter projects">' +
            '<button class="filter-btn active" type="button" data-filter="all" aria-pressed="true">All Projects</button>' +
            types.map(function (t) {
                return '<button class="filter-btn" type="button" data-filter="' + esc(slug(t)) + '" aria-pressed="false">' + esc(t) + '</button>';
            }).join('') + '</div>' : '') + '<div class="row g-4">';

        list.forEach(function (p, i) {
            const cat = esc(slug(p.type));
            if (p.featured) {
                html += '<div class="col-12 filter-item" data-category="' + cat + '"><article class="project-card project-card-lg"><div class="row g-0">' +
                    '<div class="col-lg-7"><a class="project-thumb framed fill" href="' + caseUrl(p) + '" aria-label="' + esc(p.name) + ' case study">' +
                    (safeUrl(p.image) ? '<img src="' + esc(safeUrl(p.image)) + '" alt="' + esc(p.name) + ' screenshot" loading="lazy" decoding="async" width="1920" height="1200">' : '') +
                    '</a></div><div class="col-lg-5"><div class="project-body project-body-lg">' +
                    '<div><span class="tag dark">Featured</span><span class="tag">' + esc(p.type) + '</span>' + (p.industry ? '<span class="tag light">' + esc(p.industry) + '</span>' : '') + '</div>' +
                    '<h2 class="h3">' + esc(p.name) + '</h2><p>' + esc(p.shortText) + '</p>' +
                    '<div class="mb-2">' + (p.technologies || []).slice(0, 4).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div>' +
                    '<div class="project-actions"><a href="' + caseUrl(p) + '" class="btn btn-brand btn-sm">Case Study</a>' +
                    liveButton(p, 'btn btn-outline-brand btn-sm') + '</div></div></div></div></article></div>';
            } else {
                html += '<div class="col-md-6 filter-item reveal' + (i % 2 ? ' d1' : '') + '" data-category="' + cat + '">' + projectCard(p, 'h2') + '</div>';
            }
        });
        el.innerHTML = html + '</div>';
    }

    /* Screenshot gallery: big picture + small pictures underneath. Click to see full size. */
    function galleryHtml(items, label) {
        const id = GALLERIES.push(items) - 1;
        const first = items[0];
        return '<div class="gallery" data-gallery="' + id + '">' +
            '<button type="button" class="gallery-main" aria-label="See this screenshot full size">' +
            '<span class="browser-frame"><span class="browser-bar"><span></span><span></span><span></span><em>' + esc(label) + '</em></span>' +
            '<span class="gallery-stage"><img src="' + esc(safeUrl(first.src)) + '" alt="' + esc(first.alt) + '" loading="lazy" decoding="async"></span></span>' +
            '<span class="gallery-zoom" aria-hidden="true"><i class="fas fa-expand"></i></span>' +
            '</button>' +
            '<p class="gallery-caption" aria-live="polite"><b>1 / ' + items.length + '</b><span>' + esc(first.caption) + '</span></p>' +
            (items.length > 1 ? '<div class="gallery-thumbs">' + items.map(function (it, i) {
                return '<button type="button" class="gallery-thumb' + (i ? '' : ' active') + '" data-i="' + i + '"' + (i ? '' : ' aria-current="true"') + '>' +
                    '<span class="thumb-img"><img src="' + esc(safeUrl(it.src)) + '" alt="" loading="lazy" decoding="async"></span>' +
                    '<span class="thumb-cap">' + esc(it.caption) + '</span></button>';
            }).join('') + '</div>' : '') +
            '</div>';
    }
    function phonesHtml(items) {
        const id = GALLERIES.push(items) - 1;
        return '<div class="phone-row">' + items.map(function (it, i) {
            return '<button type="button" class="phone-zoom" data-zoom="' + id + '" data-i="' + i + '" aria-label="See full size: ' + esc(it.caption) + '">' +
                '<span class="phone-frame"><img src="' + esc(safeUrl(it.src)) + '" alt="' + esc(it.alt) + '" loading="lazy" decoding="async" width="1080" height="2403"></span>' +
                '<span class="thumb-cap">' + esc(it.caption) + '</span></button>';
        }).join('') + '</div>';
    }

    /* Case study page: project.html?p=ID */
    function renderCaseStudy(el) {
        const p = findProject(new URLSearchParams(window.location.search).get('p'));
        if (!p) {
            document.title = 'Project Not Found | Growmate IT Company';
            el.innerHTML = '<section class="center-page"><div class="container"><div class="row justify-content-center"><div class="col-lg-7">' +
                '<h1 class="section-title">Project <span>not found</span></h1>' +
                '<p class="lead-lg text-muted-2 mb-4">This project may have moved. Have a look at all our work instead.</p>' +
                '<a href="projects.html" class="btn btn-brand">See All Projects</a></div></div></div></section>';
            return;
        }
        document.title = p.name + ' Case Study | Growmate IT Company';
        const meta = document.querySelector('meta[name="description"]');
        if (meta) meta.setAttribute('content', p.shortText || '');

        const label = domainOf(p.link) || p.name;
        const idx = STATE.projects.indexOf(p);
        const prev = STATE.projects[idx - 1];
        const next = STATE.projects[idx + 1];
        const facts = [['Client', p.client], ['Industry', p.industry], ['Location', p.location], ['Year', p.year]]
            .filter(function (f) { return f[1]; });
        const shots = galleryImages(p);
        const phones = phoneImages(p);
        const hasCover = !!safeUrl(p.image);
        let h = '';

        h += '<section class="page-hero case-hero' + (hasCover ? ' has-showcase' : '') + '"><div class="container">' +
            '<nav class="breadcrumb-nav" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li>' +
            '<li><a href="projects.html">Projects</a></li><li aria-current="page">' + esc(p.name) + '</li></ol></nav>' +
            '<div class="mb-3"><span class="tag">' + esc(p.type) + '</span>' + (p.industry ? '<span class="tag">' + esc(p.industry) + '</span>' : '') + '</div>' +
            '<h1>' + esc(p.name) + '</h1><p>' + esc(p.shortText) + '</p>' +
            '<div class="d-flex flex-wrap gap-2 mt-4">' + liveButton(p, 'btn btn-brand btn-lg', 'Visit Live Website') +
            '<a href="contact.html" class="btn btn-outline-light-brand btn-lg">Build Something Similar</a></div>' +
            (facts.length ? '<div class="cs-meta">' + facts.map(function (f) {
                return '<div><small>' + esc(f[0]) + '</small><strong>' + esc(f[1]) + '</strong></div>';
            }).join('') + '</div>' : '') +
            '</div></section>';

        if (hasCover) {
            h += '<section class="case-showcase"><div class="container"><div class="case-showcase-inner reveal">' +
                showcase(p, false, 'lg') + '</div></div></section>';
        }
        if (p.results && p.results.length) {
            h += '<section class="section-sm' + (hasCover ? ' pt-4' : '') + '"><div class="container"><div class="highlight-strip reveal">' +
                p.results.map(function (r) {
                    return '<div class="highlight"><div class="highlight-num">' + esc(r.value) + '</div><div class="highlight-label">' + esc(r.label) + '</div></div>';
                }).join('') + '</div></div></section>';
        }

        h += '<section class="section pt-0"><div class="container"><div class="row justify-content-center"><div class="col-lg-10">';

        if (p.about || p.challenge) {
            h += '<div class="cs-block reveal"><div class="row g-4">' +
                (p.about ? '<div class="col-md-6"><span class="eyebrow">Overview</span><h2>The project</h2><p class="mb-0">' + esc(p.about) + '</p></div>' : '') +
                (p.challenge ? '<div class="col-md-6"><span class="eyebrow">The Challenge</span><h2>What they needed</h2><p class="mb-0">' + esc(p.challenge) + '</p></div>' : '') +
                '</div></div>';
        }

        const groups = [
            ['fas fa-layer-group', 'What we built', p.features],
            ['fas fa-chart-pie', 'Admin & access', p.adminFeatures],
            ['fas fa-shield-halved', 'Security & quality', p.qualityFeatures]
        ].filter(function (g) { return g[2] && g[2].length; });
        if (groups.length) {
            h += '<div class="cs-block reveal"><span class="eyebrow">Features</span><h2>Inside the project</h2><div class="row g-4 mt-1">' +
                groups.map(function (g, i) {
                    const wide = i === 0 && g[2].length > 6;
                    return '<div class="' + (wide ? 'col-12' : 'col-md-6') + '"><div class="card-pro">' +
                        '<div class="icon-box"><i class="' + g[0] + '"></i></div><h3>' + esc(g[1]) + '</h3>' +
                        (wide ? '<div class="check-columns">' + checklist(g[2]) + '</div>' : checklist(g[2])) +
                        '</div></div>';
                }).join('') + '</div></div>';
        }

        if (shots.length) {
            h += '<div class="cs-block reveal"><span class="eyebrow">Screenshots</span><h2>A closer look</h2>' +
                '<p class="text-muted-2">' + (shots.length > 1 ? 'Choose a screenshot below. ' : '') + 'Click the big picture to see it full size.</p>' +
                galleryHtml(shots, label) + '</div>';
        }

        if (phones.length) {
            h += '<div class="cs-block reveal"><span class="eyebrow">Mobile</span><h2>On a phone</h2>' +
                '<p class="text-muted-2">How the website looks on a phone. Click a phone to see it full size.</p>' +
                phonesHtml(phones) + '</div>';
        }

        if (p.technologies && p.technologies.length) {
            h += '<div class="cs-block reveal"><span class="eyebrow">Technology</span><h2>Tech stack</h2><div>' +
                p.technologies.map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') + '</div></div>';
        }

        const reviews = STATE.reviews.filter(function (r) { return r.project === p.id; });
        if (reviews.length) {
            h += '<div class="cs-block reveal"><span class="eyebrow">Client Feedback</span><h2>What the client said</h2><div class="row g-4">' +
                reviews.map(function (r) { return '<div class="' + (reviews.length > 1 ? 'col-md-6' : 'col-12') + '">' + reviewCard(r) + '</div>'; }).join('') + '</div></div>';
        }

        h += '</div></div></div></section>';

        h += '<section class="section-sm bg-soft"><div class="container"><div class="d-flex flex-wrap justify-content-between align-items-center gap-3">' +
            (prev ? '<a href="' + caseUrl(prev) + '" class="link-arrow"><i class="fas fa-arrow-left"></i> ' + esc(prev.name) + '</a>' : '<a href="projects.html" class="link-arrow"><i class="fas fa-arrow-left"></i> All projects</a>') +
            (next ? '<a href="' + caseUrl(next) + '" class="link-arrow">' + esc(next.name) + ' <i class="fas fa-arrow-right"></i></a>' : '<a href="projects.html" class="link-arrow">All projects <i class="fas fa-arrow-right"></i></a>') +
            '</div></div></section>';

        const phone = STATE.settings.phone || '07913 174310';
        h += '<section class="section"><div class="container"><div class="cta-band reveal"><div class="row align-items-center g-4">' +
            '<div class="col-lg-6"><h2>Want something like this?</h2><p>Tell us what you need. The first conversation is free.</p></div>' +
            '<div class="col-lg-6 text-lg-end"><a href="tel:' + esc(telLink(phone)) + '" class="cta-phone d-inline-block mb-3"><i class="fas fa-phone-alt me-2"></i>' + esc(phone) + '</a>' +
            '<div class="d-flex flex-wrap gap-2 justify-content-lg-end"><a href="contact.html" class="btn btn-brand">Start Your Project</a>' +
            '<a href="https://wa.me/' + esc(telLink(phone).replace('+', '')) + '" target="_blank" rel="noopener" class="btn btn-outline-dark-brand"><i class="fab fa-whatsapp me-2"></i>WhatsApp</a>' +
            '</div></div></div></div></div></section>';

        el.innerHTML = h;
    }
    /* "07913 174310" -> "+447913174310" */
    function telLink(phone) {
        const digits = String(phone || '').replace(/[^\d+]/g, '');
        if (digits.indexOf('+') === 0) return digits;
        if (digits.indexOf('0') === 0) return '+44' + digits.slice(1);
        return digits;
    }


    /* =====================================================
       4b. REVIEWS
       ===================================================== */
    function stars(n) {
        n = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
        let s = '';
        for (let i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'fas' : 'far') + ' fa-star"></i>';
        return '<div class="stars" role="img" aria-label="' + n + ' out of 5 stars">' + s + '</div>';
    }
    function initials(name) {
        return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    }
    function niceDate(ym) {
        const m = /^(\d{4})-(\d{2})/.exec(String(ym || ''));
        if (!m) return '';
        return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][parseInt(m[2], 10) - 1] + ' ' + m[1];
    }
    function reviewCard(r) {
        const proj = r.project ? findProject(r.project) : null;
        const who = [r.role, r.business].filter(Boolean).join(', ');
        return '<article class="review-card">' + stars(r.rating) +
            '<p class="review-text">' + esc(r.text) + '</p>' +
            '<p class="small text-muted-2 mb-0">' + (r.date ? '<i class="fas fa-calendar me-1"></i> ' + esc(niceDate(r.date)) : '') +
            (proj ? (r.date ? ' · ' : '') + '<a href="' + caseUrl(proj) + '">' + esc(proj.name) + '</a>' : '') + '</p>' +
            '<div class="review-author"><div class="avatar" aria-hidden="true">' + esc(initials(r.name)) + '</div>' +
            '<div><strong>' + esc(r.name) + '</strong><span>' + esc(who) + '</span></div></div></article>';
    }
    function newestReviews() {
        return STATE.reviews.slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    }
    function renderHomeReviews(el) {
        const items = newestReviews().slice(0, parseInt(el.getAttribute('data-limit') || '3', 10));
        if (!items.length) { hide(el); return; }
        el.innerHTML = items.map(function (r, i) {
            return '<div class="col-md-6 col-lg-4 reveal' + (i ? ' d' + (i % 3) : '') + '">' + reviewCard(r) + '</div>';
        }).join('');
    }
    function renderReviewsPage(el) {
        const items = newestReviews();
        if (!items.length) {
            el.innerHTML = '<div class="empty-state"><div class="icon-box"><i class="fas fa-star"></i></div>' +
                '<h2 class="h3">Reviews coming soon</h2><p class="text-muted-2 mb-0">Client reviews will appear here.</p></div>';
            return;
        }
        const avg = (items.reduce(function (s, r) { return s + (Number(r.rating) || 0); }, 0) / items.length).toFixed(1);
        el.innerHTML = '<div class="rating-summary mb-5 reveal"><div class="big">' + avg + '</div><div>' + stars(Math.round(avg)) +
            '<span class="text-muted-2">Based on ' + items.length + ' client review' + (items.length === 1 ? '' : 's') + '</span></div></div>' +
            '<div class="row g-4">' + items.map(function (r, i) {
                return '<div class="col-md-6 col-lg-4 reveal' + (i % 3 ? ' d' + (i % 3) : '') + '">' + reviewCard(r) + '</div>';
            }).join('') + '</div>';
    }
    function renderReviewCount(el) {
        el.textContent = STATE.reviews.length;
    }

    function renderAll() {
        const jobs = {
            'featured-project': renderFeatured,
            'project-grid': renderGrid,
            'projects-page': renderProjectsPage,
            'case-study': renderCaseStudy,
            'reviews-home': renderHomeReviews,
            'reviews-page': renderReviewsPage,
            'review-count': renderReviewCount
        };
        document.querySelectorAll('[data-render]').forEach(function (el) {
            const fn = jobs[el.getAttribute('data-render')];
            if (!fn) return;
            try { fn(el); } catch (err) { console.error('Growmate: could not build ' + el.getAttribute('data-render'), err); }
        });
    }


    /* =====================================================
       4c. SCREENSHOT VIEWER (full-size pictures)
       ===================================================== */
    let viewer = null;
    function getViewer() {
        if (viewer) return viewer;
        const box = document.createElement('dialog');
        box.className = 'lightbox';
        box.setAttribute('aria-label', 'Screenshot viewer');
        box.innerHTML =
            '<button type="button" class="lb-btn lb-close" aria-label="Close"><i class="fas fa-xmark"></i></button>' +
            '<button type="button" class="lb-btn lb-prev" aria-label="Previous screenshot"><i class="fas fa-chevron-left"></i></button>' +
            '<figure class="lb-figure"><img alt=""><figcaption></figcaption></figure>' +
            '<button type="button" class="lb-btn lb-next" aria-label="Next screenshot"><i class="fas fa-chevron-right"></i></button>';
        document.body.appendChild(box);

        const img = box.querySelector('img');
        const caption = box.querySelector('figcaption');
        const state = { list: [], i: 0, opener: null };

        function show(i) {
            const n = state.list.length;
            state.i = (i + n) % n;
            const item = state.list[state.i];
            img.src = item.src;
            img.alt = item.alt || item.caption || '';
            caption.textContent = (n > 1 ? (state.i + 1) + ' / ' + n + '  ·  ' : '') + (item.caption || '');
            box.classList.toggle('single', n < 2);
        }
        function close() {
            if (box.open && box.close) box.close(); else { box.removeAttribute('open'); onClose(); }
        }
        function onClose() {
            document.documentElement.classList.remove('lb-open');
            if (state.opener) state.opener.focus();
        }

        box.querySelector('.lb-close').addEventListener('click', close);
        box.querySelector('.lb-prev').addEventListener('click', function () { show(state.i - 1); });
        box.querySelector('.lb-next').addEventListener('click', function () { show(state.i + 1); });
        box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('lb-figure')) close(); });
        box.addEventListener('close', onClose);
        box.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowLeft') { e.preventDefault(); show(state.i - 1); }
            if (e.key === 'ArrowRight') { e.preventDefault(); show(state.i + 1); }
            if (e.key === 'Escape' && !box.close) close();
        });
        let startX = null;
        box.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
        box.addEventListener('touchend', function (e) {
            if (startX === null || state.list.length < 2) return;
            const dx = e.changedTouches[0].clientX - startX;
            startX = null;
            if (Math.abs(dx) > 50) show(state.i + (dx < 0 ? 1 : -1));
        });

        viewer = {
            open: function (list, i, opener) {
                if (!list || !list.length) return;
                state.list = list;
                state.opener = opener || null;
                show(i || 0);
                document.documentElement.classList.add('lb-open');
                if (box.showModal) box.showModal(); else box.setAttribute('open', '');
                box.querySelector('.lb-close').focus();
            }
        };
        return viewer;
    }

    function galleries() {
        document.querySelectorAll('[data-gallery]').forEach(function (g) {
            const items = GALLERIES[parseInt(g.getAttribute('data-gallery'), 10)] || [];
            const main = g.querySelector('.gallery-main');
            const img = main.querySelector('img');
            const num = g.querySelector('.gallery-caption b');
            const text = g.querySelector('.gallery-caption span');
            const thumbs = g.querySelectorAll('.gallery-thumb');
            let current = 0;

            function select(i) {
                if (i === current) return;
                current = i;
                const item = items[i];
                img.classList.add('is-changing');
                img.onload = function () { img.classList.remove('is-changing'); };
                img.src = item.src;
                img.alt = item.alt;
                num.textContent = (i + 1) + ' / ' + items.length;
                text.textContent = item.caption;
                thumbs.forEach(function (t, k) {
                    t.classList.toggle('active', k === i);
                    if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
                });
            }
            thumbs.forEach(function (t) {
                t.addEventListener('click', function () { select(parseInt(t.getAttribute('data-i'), 10)); });
            });
            main.addEventListener('click', function () { getViewer().open(items, current, main); });
        });

        document.querySelectorAll('[data-zoom]').forEach(function (b) {
            const items = GALLERIES[parseInt(b.getAttribute('data-zoom'), 10)] || [];
            b.addEventListener('click', function () { getViewer().open(items, parseInt(b.getAttribute('data-i'), 10) || 0, b); });
        });
    }


    /* =====================================================
       5. BEHAVIOUR (menu, animations, filters, cookies, form)
       ===================================================== */
    function activeMenu() {
        const page = window.location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
        document.querySelectorAll('.site-nav .nav-link, .site-nav .dropdown-item').forEach(function (link) {
            const target = (link.getAttribute('href') || '').replace(/\.html$/, '');
            if (target === page) { link.classList.add('active'); link.setAttribute('aria-current', 'page'); }
        });
        const services = document.querySelector('.site-nav .dropdown-toggle');
        if (services && (page === 'services' || page.indexOf('service-') === 0)) services.classList.add('active');
        const projects = document.querySelector('.site-nav .nav-link[href="projects.html"]');
        if (projects && page === 'project') projects.classList.add('active');
    }

    function navAndTopButton() {
        const nav = document.querySelector('.site-nav');
        const top = document.getElementById('backToTop');
        function onScroll() {
            const y = window.scrollY || document.documentElement.scrollTop;
            if (nav) nav.classList.toggle('scrolled', y > 20);
            if (top) top.classList.toggle('show', y > 500);
        }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        if (top) top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

        /* "Skip to content" link (for keyboard users) */
        const skip = document.querySelector('.skip-link');
        const main = document.getElementById('main');
        if (skip && main) {
            skip.addEventListener('click', function (e) {
                e.preventDefault();
                main.setAttribute('tabindex', '-1');
                main.focus();
                main.scrollIntoView();
            });
        }

        const menu = document.getElementById('mainMenu');
        if (menu) {
            menu.querySelectorAll('a:not(.dropdown-toggle)').forEach(function (a) {
                a.addEventListener('click', function () {
                    if (menu.classList.contains('show') && window.bootstrap) window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
                });
            });
        }
    }

    function reveal() {
        const items = document.querySelectorAll('.reveal');
        if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('in'); }); return; }
        const io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        items.forEach(function (el) { io.observe(el); });
    }

    function counters() {
        const els = document.querySelectorAll('[data-count]');
        function run(el) {
            const target = parseInt(el.getAttribute('data-count'), 10) || 0;
            const suffix = el.getAttribute('data-suffix') || '';
            const prefix = el.getAttribute('data-prefix') || '';
            let start = null;
            function tick(t) {
                if (!start) start = t;
                const k = Math.min((t - start) / 1400, 1);
                el.textContent = prefix + Math.floor(k * target) + suffix;
                if (k < 1) requestAnimationFrame(tick); else el.textContent = prefix + target + suffix;
            }
            requestAnimationFrame(tick);
        }
        if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
        const io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
        }, { threshold: 0.5 });
        els.forEach(function (el) { io.observe(el); });
    }

    function filters() {
        const buttons = document.querySelectorAll('.filter-btn');
        const items = document.querySelectorAll('.filter-item');
        buttons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                const f = btn.getAttribute('data-filter');
                buttons.forEach(function (b) { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
                btn.classList.add('active'); btn.setAttribute('aria-pressed', 'true');
                items.forEach(function (it) {
                    const cats = (it.getAttribute('data-category') || '').split(' ');
                    it.classList.toggle('is-hidden', !(f === 'all' || cats.indexOf(f) !== -1));
                    it.classList.add('in');
                });
            });
        });
    }

    function cookies() {
        const banner = document.getElementById('cookieBanner');
        if (!banner) return;
        let saved = null;
        try { saved = localStorage.getItem('growmate_cookie_choice'); } catch (e) { saved = null; }
        if (!saved) setTimeout(function () { banner.classList.add('show'); }, 1200);
        banner.querySelectorAll('[data-cookie]').forEach(function (b) {
            b.addEventListener('click', function () {
                try { localStorage.setItem('growmate_cookie_choice', b.getAttribute('data-cookie')); } catch (e) { /* ignore */ }
                banner.classList.remove('show');
            });
        });
    }

    function footerYear() {
        const y = document.getElementById('year');
        if (y) y.textContent = new Date().getFullYear();
    }

    function preselectService() {
        const select = document.getElementById('service');
        if (!select) return;
        const wanted = new URLSearchParams(window.location.search).get('service');
        if (!wanted) return;
        const option = select.querySelector('option[data-key="' + wanted.replace(/[^a-z-]/gi, '') + '"]');
        if (option) option.selected = true;
    }

    /* Contact form, sent with EmailJS. Keys live in assets/data/settings.json.
       Until the keys are added, the form opens the visitor's email app with the message ready to send. */
    function contactForm() {
        const form = document.getElementById('contactForm');
        if (!form) return;
        const s = STATE.settings || {};
        const status = document.getElementById('formStatus');
        const button = form.querySelector('button[type="submit"]');
        const buttonText = button.querySelector('.btn-text');
        function keyOk(v) { return v && String(v).indexOf('PASTE_') !== 0; }
        const keysSet = keyOk(s.emailjsPublicKey) && keyOk(s.emailjsServiceId) && keyOk(s.emailjsTemplateId);
        const phone = s.phone || '07913 174310';
        const email = s.email || 'growmate35@gmail.com';

        let sdkReady = null;
        function loadSdk() {
            if (window.emailjs) return Promise.resolve();
            if (sdkReady) return sdkReady;
            sdkReady = new Promise(function (resolve, reject) {
                const tag = document.createElement('script');
                tag.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4.4.1/dist/email.min.js';
                tag.onload = resolve;
                tag.onerror = function () { sdkReady = null; reject(new Error('EmailJS did not load')); };
                document.head.appendChild(tag);
            }).then(function () { window.emailjs.init({ publicKey: s.emailjsPublicKey }); });
            return sdkReady;
        }
        if (keysSet) loadSdk().catch(function () { /* tried again on submit */ });

        function value(id) {
            const el = form.querySelector('#' + id);
            return el ? String(el.value || '').trim() : '';
        }
        function mailtoLink() {
            const body = 'Name: ' + value('name') + '\nEmail: ' + value('email') + '\nPhone: ' + (value('phone') || '-') +
                '\nService: ' + value('service') + '\nBudget: ' + value('budget') + '\n\n' + value('message');
            return 'mailto:' + email + '?subject=' + encodeURIComponent('New enquiry from ' + value('name')) + '&body=' + encodeURIComponent(body);
        }
        function showStatus(html, type) { status.innerHTML = html; status.className = 'form-status ' + type; }
        function loading(on) {
            button.disabled = on;
            button.classList.toggle('is-loading', on);
            if (buttonText) buttonText.textContent = on ? 'Sending...' : 'Send Message';
        }
        const other = ' You can also call or WhatsApp us on <a href="tel:' + esc(telLink(phone)) + '">' + esc(phone) + '</a>.';

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            status.className = 'form-status';
            const trap = form.querySelector('.hp-field input');
            if (trap && trap.value) { window.location.href = 'thank-you.html'; return; }
            if (!form.checkValidity()) {
                form.classList.add('was-validated');
                const bad = form.querySelector(':invalid');
                if (bad) bad.focus();
                return;
            }
            if (!keysSet) {
                window.location.href = mailtoLink();
                showStatus('<strong>Almost done!</strong> Your email app has opened with your message ready. Just press <strong>Send</strong>.' + other, 'success');
                return;
            }
            loading(true);
            loadSdk()
                .then(function () { return window.emailjs.sendForm(s.emailjsServiceId, s.emailjsTemplateId, form); })
                .then(function () { form.reset(); window.location.href = 'thank-you.html'; })
                .catch(function (err) {
                    console.error('EmailJS error:', err);
                    loading(false);
                    showStatus('Sorry, your message could not be sent right now. <a href="' + esc(mailtoLink()) + '">Send it by email instead</a>.' + other, 'error');
                });
        });
    }


    /* =====================================================
       START
       ===================================================== */
    document.documentElement.classList.remove('no-js');

    function start() {
        Promise.all([
            loadLayout(),
            loadJson('assets/data/projects.json', []).then(function (d) { STATE.projects = Array.isArray(d) ? d : []; }),
            loadJson('assets/data/reviews.json', []).then(function (d) { STATE.reviews = Array.isArray(d) ? d : []; }),
            loadJson('assets/data/settings.json', {}).then(function (d) { STATE.settings = d || {}; })
        ]).then(function () {
            renderAll();
            activeMenu();
            navAndTopButton();
            reveal();
            counters();
            filters();
            galleries();
            cookies();
            footerYear();
            preselectService();
            contactForm();
            document.body.classList.add('is-ready');
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
