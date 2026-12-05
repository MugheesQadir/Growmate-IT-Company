/* =========================================================
   GROWMATE - PAGE BUILDER
   File: assets/js/site-content.js
   ---------------------------------------------------------
   You do NOT need to edit this file.
   It reads assets/js/data/projects.js and assets/js/data/reviews.js
   and builds the project cards, case study pages and reviews.

   It must load AFTER the two data files and BEFORE main.js.
   ========================================================= */

(function () {
    'use strict';

    const PROJECTS = Array.isArray(window.GROWMATE_PROJECTS) ? window.GROWMATE_PROJECTS : [];
    const REAL_REVIEWS = Array.isArray(window.GROWMATE_REVIEWS) ? window.GROWMATE_REVIEWS : [];

    if (!Array.isArray(window.GROWMATE_PROJECTS)) {
        console.error('Growmate: projects.js did not load. Check assets/js/data/projects.js for a missing comma or quote.');
    }
    if (!Array.isArray(window.GROWMATE_REVIEWS)) {
        console.error('Growmate: reviews.js did not load. Check assets/js/data/reviews.js for a missing comma or quote.');
    }

    /* ---------- Sample reviews (only on your own computer) ---------- */
    const IS_LOCAL = ['localhost', '127.0.0.1', ''].indexOf(window.location.hostname) !== -1;
    const SAMPLE_REVIEWS = [
        { name: 'Sample Client', role: 'Owner', business: 'Sample Business', rating: 5, date: '2026-12', project: 'nexura', text: 'This is a sample review to test the design. It is only visible on your computer and never on the live website.', sample: true },
        { name: 'Test Person', role: 'Manager', business: 'Test Company', rating: 5, date: '2026-11', project: '', text: 'Another sample review, so you can see how a longer review looks when it wraps onto more than one line in the card.', sample: true },
        { name: 'Demo User', role: 'Director', business: 'Demo Ltd', rating: 4, date: '2026-10', project: '', text: 'Short sample review.', sample: true }
    ];
    const REVIEWS = REAL_REVIEWS.length ? REAL_REVIEWS : (IS_LOCAL ? SAMPLE_REVIEWS : []);

    const CATEGORY_LABELS = {
        website: 'Websites',
        ecommerce: 'Online Stores',
        system: 'Dashboards & Systems',
        app: 'Mobile Apps',
        booking: 'Booking Systems',
        ads: 'Meta Ads'
    };

    /* ---------- Small helpers ---------- */
    function esc(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function safeUrl(url) {
        url = String(url || '').trim();
        if (/^https?:\/\//i.test(url)) return url;
        if (/^[\w\-./?=&#%]+$/.test(url) && url.indexOf('//') === -1 && url.indexOf(':') === -1) return url;
        return '';
    }
    function domainOf(url) {
        try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
    }
    function caseStudyUrl(p) { return 'project.html?p=' + encodeURIComponent(p.id); }
    function list(items) {
        return (items || []).map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    }
    function tags(p) {
        let html = '';
        if (p.status === 'in-progress') html += '<span class="tag progress"><i class="fas fa-hammer me-1"></i>In Progress</span>';
        (p.tags || []).forEach(function (t) {
            if (p.status === 'in-progress' && /in progress/i.test(t)) return;
            html += '<span class="tag">' + esc(t) + '</span>';
        });
        return html;
    }
    function liveButton(p, cls, text) {
        const url = safeUrl(p.liveUrl);
        if (!url) return '';
        return '<a href="' + esc(url) + '" target="_blank" rel="noopener" class="' + cls + '">' +
            esc(text || 'View Live') + ' <i class="fas fa-arrow-up-right-from-square ms-1"></i></a>';
    }
    function browserFrame(img, label, lazy) {
        if (!img || !img.src) return '';
        return '<div class="browser-frame">' +
            '<div class="browser-bar"><span></span><span></span><span></span><em>' + esc(label) + '</em></div>' +
            '<img src="' + esc(safeUrl(img.src)) + '" alt="' + esc(img.alt || '') + '"' + (lazy ? ' loading="lazy"' : '') + ' width="1920" height="1200">' +
            '</div>';
    }
    function stars(n) {
        n = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
        let s = '';
        for (let i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'fas' : 'far') + ' fa-star"></i>';
        return '<div class="stars" aria-label="' + n + ' out of 5 stars">' + s + '</div>';
    }
    function initials(name) {
        return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2)
            .map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
    }
    function niceDate(ym) {
        const m = /^(\d{4})-(\d{2})/.exec(String(ym || ''));
        if (!m) return '';
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return (months[parseInt(m[2], 10) - 1] || '') + ' ' + m[1];
    }
    function findProject(id) {
        for (let i = 0; i < PROJECTS.length; i++) if (PROJECTS[i].id === id) return PROJECTS[i];
        return null;
    }
    function hideSection(el) {
        const target = el.closest('[data-hide-if-empty]') || el.closest('section');
        if (target) target.classList.add('d-none');
    }


    /* =====================================================
       PROJECT CARDS
       ===================================================== */
    function projectCard(p, heading) {
        const h = heading || 'h3';
        const cover = p.images && p.images.cover;
        return '<article class="project-card">' +
            '<a class="project-thumb framed d-block" href="' + caseStudyUrl(p) + '" aria-label="' + esc(p.name) + ' case study">' +
            (cover ? '<img src="' + esc(safeUrl(cover.src)) + '" alt="' + esc(cover.alt || p.name) + '" loading="lazy" width="1920" height="1200">' : '') +
            '</a>' +
            '<div class="project-body">' +
            '<div>' + tags(p) + '</div>' +
            '<' + h + '>' + esc(p.name) + '</' + h + '>' +
            '<p>' + esc(p.cardText) + '</p>' +
            '<div class="project-actions">' +
            '<a href="' + caseStudyUrl(p) + '" class="btn btn-brand btn-sm">Case Study</a>' +
            liveButton(p, 'btn btn-outline-brand btn-sm') +
            '</div></div></article>';
    }

    function featuredWideCard(p) {
        const cover = p.images && p.images.cover;
        return '<article class="project-card">' +
            '<div class="row g-0 align-items-stretch">' +
            '<div class="col-lg-7"><a class="project-thumb framed fill d-block" href="' + caseStudyUrl(p) + '" aria-label="' + esc(p.name) + ' case study">' +
            (cover ? '<img src="' + esc(safeUrl(cover.src)) + '" alt="' + esc(cover.alt || p.name) + '" loading="lazy" width="1920" height="1200">' : '') +
            '</a></div>' +
            '<div class="col-lg-5"><div class="project-body project-body-lg">' +
            '<div><span class="tag dark">Featured</span>' + tags(p) + '</div>' +
            '<h2 class="h3">' + esc(p.name) + '</h2>' +
            '<p>' + esc(p.cardText) + '</p>' +
            '<div class="project-actions">' +
            '<a href="' + caseStudyUrl(p) + '" class="btn btn-brand btn-sm">Case Study</a>' +
            liveButton(p, 'btn btn-outline-brand btn-sm') +
            '</div></div></div></div></article>';
    }


    /* ---------- Home: big featured project ---------- */
    function renderFeatured(el) {
        const p = PROJECTS.filter(function (x) { return x.featured; })[0] || PROJECTS[0];
        if (!p) { hideSection(el); return; }
        const label = domainOf(p.liveUrl) || p.name;
        const tagPills = (p.tags || []).map(function (t) { return '<span><i class="fas fa-check"></i> ' + esc(t) + '</span>'; }).join('');
        const mobile = p.images && p.images.mobile;
        el.innerHTML =
            '<div class="row align-items-center g-5">' +
            '<div class="col-lg-5 reveal">' +
            '<span class="eyebrow">Featured Project</span>' +
            '<h2 class="section-title">' + esc(p.name) + '</h2>' +
            '<p>' + esc(p.cardText) + '</p>' +
            '<div class="feature-pills">' + tagPills + '</div>' +
            '<div class="d-flex flex-wrap gap-2">' +
            '<a href="' + caseStudyUrl(p) + '" class="btn btn-brand">Read the Case Study</a>' +
            liveButton(p, 'btn btn-outline-light-brand', 'Visit Website') +
            '</div></div>' +
            '<div class="col-lg-7 reveal d2"><div class="showcase-stage">' +
            browserFrame(p.images && p.images.cover, label, true) +
            (mobile ? '<div class="phone-frame"><img src="' + esc(safeUrl(mobile.src)) + '" alt="' + esc(mobile.alt || '') + '" loading="lazy" width="1080" height="2400"></div>' : '') +
            '</div></div></div>';
    }

    /* ---------- Grids (home "recent", service pages) ---------- */
    function renderGrid(el) {
        let items = PROJECTS.slice();
        const cat = el.getAttribute('data-category');
        if (cat) items = items.filter(function (p) { return (p.categories || []).indexOf(cat) !== -1; });
        if (el.getAttribute('data-exclude-featured') === 'true') {
            const featured = PROJECTS.filter(function (x) { return x.featured; })[0] || PROJECTS[0];
            items = items.filter(function (p) { return p !== featured; });
        }
        const limit = parseInt(el.getAttribute('data-limit') || '0', 10);
        if (limit) items = items.slice(0, limit);
        if (!items.length) { hideSection(el); return; }
        const col = items.length === 1 ? 'col-lg-8 mx-auto' : (items.length === 2 ? 'col-md-6' : 'col-md-6 col-lg-4');
        el.innerHTML = items.map(function (p, i) {
            return '<div class="' + col + ' reveal' + (i % 3 ? ' d' + (i % 3) : '') + '">' + projectCard(p) + '</div>';
        }).join('');
    }

    /* ---------- Projects page: filters + featured + grid ---------- */
    function renderProjectsPage(el) {
        if (!PROJECTS.length) {
            el.innerHTML = '<p class="text-center text-muted-2">Projects are coming soon.</p>';
            return;
        }
        const used = {};
        PROJECTS.forEach(function (p) { (p.categories || []).forEach(function (c) { used[c] = true; }); });
        let filters = '<div class="filter-bar" role="group" aria-label="Filter projects">' +
            '<button class="filter-btn active" type="button" data-filter="all" aria-pressed="true">All</button>';
        Object.keys(CATEGORY_LABELS).forEach(function (c) {
            if (used[c]) filters += '<button class="filter-btn" type="button" data-filter="' + c + '" aria-pressed="false">' + esc(CATEGORY_LABELS[c]) + '</button>';
        });
        filters += '</div>';

        const featured = PROJECTS.filter(function (x) { return x.featured; })[0];
        let grid = '<div class="row g-4">';
        PROJECTS.forEach(function (p) {
            const cats = (p.categories || []).join(' ');
            if (p === featured) {
                grid += '<div class="col-12 filter-item" data-category="' + esc(cats) + '">' + featuredWideCard(p) + '</div>';
            } else {
                grid += '<div class="col-md-6 filter-item" data-category="' + esc(cats) + '">' + projectCard(p, 'h2') + '</div>';
            }
        });
        grid += '</div>';
        el.innerHTML = filters + grid;
    }


    /* =====================================================
       CASE STUDY PAGE (project.html?p=ID)
       ===================================================== */
    function renderCaseStudy(el) {
        const id = new URLSearchParams(window.location.search).get('p');
        const p = findProject(id);

        if (!p) {
            document.title = 'Project Not Found | Growmate IT Company';
            el.innerHTML =
                '<section class="center-page"><div class="container"><div class="row justify-content-center"><div class="col-lg-7">' +
                '<div class="big-code"><i class="fas fa-folder-open"></i></div>' +
                '<h1 class="section-title">Project <span>not found</span></h1>' +
                '<p class="lead-lg text-muted-2 mb-4">This project may have moved. Have a look at all our work instead.</p>' +
                '<a href="projects.html" class="btn btn-brand">See All Projects</a>' +
                '</div></div></div></section>';
            return;
        }

        // Page title + description for Google and the browser tab
        document.title = p.name + ' Case Study | Growmate IT Company';
        const desc = document.querySelector('meta[name="description"]');
        if (desc) desc.setAttribute('content', p.headline || p.cardText || '');
        addBreadcrumbData(p);

        const label = domainOf(p.liveUrl) || p.name;
        const idx = PROJECTS.indexOf(p);
        const prev = PROJECTS[idx - 1];
        const next = PROJECTS[idx + 1];
        const service = (p.cta && p.cta.service) || 'websites';
        let h = '';

        // 1. Hero
        h += '<section class="page-hero"><div class="container">' +
            '<nav class="breadcrumb-nav" aria-label="Breadcrumb"><ol>' +
            '<li><a href="index.html">Home</a></li><li><a href="projects.html">Projects</a></li>' +
            '<li aria-current="page">' + esc(p.name) + '</li></ol></nav>' +
            '<div class="mb-3 hero-tags">' + tags(p) + '</div>' +
            '<h1>' + esc(p.name) + '</h1>' +
            '<p>' + esc(p.headline || p.cardText) + '</p>' +
            '<div class="d-flex flex-wrap gap-2 mt-4">' +
            liveButton(p, 'btn btn-brand', 'Visit Live Website') +
            '<a href="contact.html?service=' + esc(service) + '" class="btn btn-outline-light-brand">Build Something Similar</a>' +
            '</div>';
        if (p.facts && p.facts.length) {
            h += '<div class="cs-meta">' + p.facts.map(function (f) {
                return '<div><small>' + esc(f.label) + '</small><strong>' + esc(f.value) + '</strong></div>';
            }).join('') + '</div>';
        }
        h += '</div></section>';

        // 2. Cover
        if (p.images && p.images.cover) {
            h += '<section class="section-sm"><div class="container"><div class="reveal">' +
                browserFrame(p.images.cover, label, false) + '</div></div></section>';
        }

        // 3. Highlights (big numbers)
        if (p.highlights && p.highlights.length) {
            h += '<section class="section-sm pt-0"><div class="container"><div class="highlight-strip reveal">' +
                p.highlights.map(function (x) {
                    return '<div class="highlight"><div class="highlight-num">' + esc(x.value) + '</div><div class="highlight-label">' + esc(x.label) + '</div></div>';
                }).join('') + '</div></div></section>';
        }

        h += '<section class="section pt-0"><div class="container"><div class="row justify-content-center"><div class="col-lg-10">';

        // 4. Client
        if (p.client) {
            h += '<div class="cs-block reveal"><span class="eyebrow">The Client</span><h2>Who they are</h2><p class="mb-0">' + esc(p.client) + '</p></div>';
        }

        // 5. Challenge
        if (p.challenge) {
            h += '<div class="cs-block reveal"><span class="eyebrow">The Challenge</span><h2>What they needed</h2>' +
                (p.challenge.intro ? '<p>' + esc(p.challenge.intro) + '</p>' : '') +
                (p.challenge.points ? '<ul class="check-list mb-0">' + list(p.challenge.points) + '</ul>' : '') + '</div>';
        }

        // 6. Solution
        if (p.solution) {
            h += '<div class="cs-block reveal"><span class="eyebrow">What We Built</span><h2>The solution</h2>' +
                (p.solution.intro ? '<p>' + esc(p.solution.intro) + '</p>' : '') +
                '<div class="row g-4 mt-1">' +
                (p.solution.blocks || []).map(function (b) {
                    return '<div class="col-md-6"><div class="card-pro">' +
                        '<div class="icon-box"><i class="' + esc(b.icon || 'fas fa-check') + '"></i></div>' +
                        '<h3>' + esc(b.title) + '</h3>' +
                        '<ul class="check-list mb-0">' + list(b.points) + '</ul></div></div>';
                }).join('') + '</div></div>';
        }

        // 7. Progress (in-progress projects)
        if (p.progress && p.progress.length) {
            h += '<div class="cs-block reveal"><span class="eyebrow">Project Status</span><h2>Where it stands</h2>' +
                '<ul class="progress-list">' + p.progress.map(function (x) {
                    return '<li class="' + (x.done ? 'done' : 'todo') + '"><i class="fas ' + (x.done ? 'fa-circle-check' : 'fa-hourglass-half') + '"></i>' +
                        esc(x.label) + '<span>' + (x.done ? 'Done' : 'In progress') + '</span></li>';
                }).join('') + '</ul></div>';
        }

        // 8. Gallery
        if (p.gallery && p.gallery.length) {
            const desktops = p.gallery.filter(function (g) { return g.type !== 'mobile'; });
            const mobiles = p.gallery.filter(function (g) { return g.type === 'mobile'; });
            h += '<div class="cs-block reveal"><span class="eyebrow">Screenshots</span><h2>A closer look</h2><div class="row g-4 align-items-center">';
            desktops.forEach(function (g) {
                h += '<div class="' + (mobiles.length ? 'col-md-8' : 'col-12') + '">' + browserFrame(g, label, true) +
                    (g.caption ? '<p class="small text-muted-2 mt-2 mb-0">' + esc(g.caption) + '</p>' : '') + '</div>';
            });
            mobiles.forEach(function (g) {
                h += '<div class="col-md-4"><div class="phone-frame"><img src="' + esc(safeUrl(g.src)) + '" alt="' + esc(g.alt || '') + '" loading="lazy" width="1080" height="2400"></div>' +
                    (g.caption ? '<p class="small text-muted-2 mt-2 mb-0 text-center">' + esc(g.caption) + '</p>' : '') + '</div>';
            });
            h += '</div></div>';
        }

        // 9. Technology
        if (p.tech && p.tech.length) {
            h += '<div class="cs-block reveal"><span class="eyebrow">Technology</span><h2>Tech we used</h2><div class="tech-groups">' +
                p.tech.map(function (g) {
                    return '<div class="tech-group"><h3>' + esc(g.group) + '</h3><div>' +
                        (g.items || []).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('') +
                        '</div></div>';
                }).join('') + '</div></div>';
        }

        // 10. Benefits
        if (p.benefits && p.benefits.length) {
            h += '<div class="cs-block reveal"><span class="eyebrow">The Benefits</span><h2>What it means for the business</h2>' +
                p.benefits.map(function (b) {
                    return '<div class="benefit"><span class="icon-box sm"><i class="' + esc(b.icon || 'fas fa-check') + '"></i></span>' +
                        '<div><h3 class="h4">' + esc(b.title) + '</h3><p>' + esc(b.text) + '</p></div></div>';
                }).join('') + '</div>';
        }

        // 11. Reviews for this project
        const projectReviews = REVIEWS.filter(function (r) { return r.project === p.id; });
        if (projectReviews.length) {
            h += '<div class="cs-block reveal"><span class="eyebrow">Client Feedback</span><h2>What the client said</h2>' +
                projectReviews.map(function (r) { return '<div class="mb-3">' + reviewCard(r) + '</div>'; }).join('') + '</div>';
        }

        h += '</div></div></div></section>';

        // 12. Previous / next
        h += '<section class="section-sm bg-soft"><div class="container"><div class="d-flex flex-wrap justify-content-between align-items-center gap-3">' +
            (prev ? '<a href="' + caseStudyUrl(prev) + '" class="link-arrow"><i class="fas fa-arrow-left"></i> ' + esc(prev.name) + '</a>' : '<a href="projects.html" class="link-arrow"><i class="fas fa-arrow-left"></i> All projects</a>') +
            (next ? '<a href="' + caseStudyUrl(next) + '" class="link-arrow">' + esc(next.name) + ' <i class="fas fa-arrow-right"></i></a>' : '<a href="projects.html" class="link-arrow">All projects <i class="fas fa-arrow-right"></i></a>') +
            '</div></div></section>';

        // 13. Call to action
        const cta = p.cta || {};
        h += '<section class="section"><div class="container"><div class="cta-band reveal"><div class="row align-items-center g-4">' +
            '<div class="col-lg-6"><h2>' + esc(cta.title || 'Want something similar?') + '</h2><p>' + esc(cta.text || 'The first conversation is free.') + '</p></div>' +
            '<div class="col-lg-6 text-lg-end">' +
            '<a href="tel:+447913174310" class="cta-phone d-inline-block mb-3"><i class="fas fa-phone-alt me-2"></i>07913 174310</a>' +
            '<div class="d-flex flex-wrap gap-2 justify-content-lg-end">' +
            '<a href="contact.html?service=' + esc(service) + '" class="btn btn-brand">Start Your Project</a>' +
            '<a href="https://wa.me/447913174310" target="_blank" rel="noopener" class="btn btn-outline-dark-brand"><i class="fab fa-whatsapp me-2"></i>WhatsApp</a>' +
            '</div></div></div></div></div></section>';

        el.innerHTML = h;
    }

    function addBreadcrumbData(p) {
        const data = {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: new URL('index.html', window.location.href).href },
                { '@type': 'ListItem', position: 2, name: 'Projects', item: new URL('projects.html', window.location.href).href },
                { '@type': 'ListItem', position: 3, name: p.name }
            ]
        };
        const s = document.createElement('script');
        s.type = 'application/ld+json';
        s.textContent = JSON.stringify(data);
        document.head.appendChild(s);
    }


    /* =====================================================
       REVIEWS
       ===================================================== */
    function reviewCard(r) {
        const proj = r.project ? findProject(r.project) : null;
        const who = [r.role, r.business].filter(Boolean).join(', ') + (r.location ? ' · ' + r.location : '');
        return '<article class="review-card' + (r.sample ? ' is-sample' : '') + '">' +
            (r.sample ? '<span class="sample-badge">SAMPLE · only visible on your computer</span>' : '') +
            stars(r.rating) +
            '<p class="review-text">' + esc(r.text) + '</p>' +
            '<p class="small text-muted-2 mb-0">' +
            (r.date ? '<i class="fas fa-calendar me-1"></i> ' + esc(niceDate(r.date)) : '') +
            (proj ? (r.date ? ' · ' : '') + '<a href="' + caseStudyUrl(proj) + '">' + esc(proj.name) + '</a>' : '') +
            '</p>' +
            '<div class="review-author"><div class="avatar">' + esc(initials(r.name)) + '</div>' +
            '<div><strong>' + esc(r.name) + '</strong><span>' + esc(who) + '</span></div></div>' +
            '</article>';
    }

    function sortedReviews() {
        return REVIEWS.slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    }

    /* ---------- Home: 3 newest reviews ---------- */
    function renderHomeReviews(el) {
        const items = sortedReviews().slice(0, 3);
        if (!items.length) { hideSection(el); return; }
        el.innerHTML = items.map(function (r, i) {
            return '<div class="col-md-6 col-lg-4 reveal' + (i ? ' d' + i : '') + '">' + reviewCard(r) + '</div>';
        }).join('');
    }

    /* ---------- Reviews page ---------- */
    function renderReviewsPage(el) {
        const items = sortedReviews();
        if (!items.length) {
            el.innerHTML =
                '<div class="empty-state reveal"><div class="icon-box"><i class="fas fa-star"></i></div>' +
                '<h2 class="h3">We\'re collecting our first reviews</h2>' +
                '<p class="text-muted-2 mx-auto max-w-700">Growmate is a new company, and we would rather show you no reviews than fake ones. Reviews from our clients will appear here as projects are completed.</p>' +
                '<div class="d-flex flex-wrap gap-2 justify-content-center mt-3">' +
                '<a href="projects.html" class="btn btn-brand">See Our Projects</a>' +
                '<a href="#leave-review" class="btn btn-outline-brand">Leave a Review</a></div></div>';
            return;
        }
        const total = items.reduce(function (sum, r) { return sum + (Number(r.rating) || 0); }, 0);
        const avg = (total / items.length).toFixed(1);
        el.innerHTML =
            '<div class="rating-summary mb-5 reveal"><div class="big">' + avg + '</div><div>' +
            stars(Math.round(avg)) +
            '<span class="text-muted-2">Based on ' + items.length + ' client review' + (items.length === 1 ? '' : 's') + '</span>' +
            '</div></div>' +
            '<div class="row g-4">' + items.map(function (r) {
                return '<div class="col-md-6 col-lg-4 reveal">' + reviewCard(r) + '</div>';
            }).join('') + '</div>';
    }


    /* =====================================================
       RUN
       ===================================================== */
    document.addEventListener('DOMContentLoaded', function () {
        const jobs = {
            'featured-project': renderFeatured,
            'project-grid': renderGrid,
            'projects-page': renderProjectsPage,
            'case-study': renderCaseStudy,
            'reviews-home': renderHomeReviews,
            'reviews-page': renderReviewsPage
        };
        document.querySelectorAll('[data-render]').forEach(function (el) {
            const fn = jobs[el.getAttribute('data-render')];
            if (!fn) return;
            try { fn(el); } catch (err) { console.error('Growmate: could not build', el.getAttribute('data-render'), err); }
        });
    });
})();
