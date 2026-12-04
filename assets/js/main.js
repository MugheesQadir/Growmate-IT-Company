/* =========================================================
   GROWMATE IT COMPANY - MAIN JAVASCRIPT
   File: assets/js/main.js
   ---------------------------------------------------------
   0.  Settings (EmailJS keys)
   1.  JavaScript is on
   2.  Active menu link
   3.  Navbar shadow + back-to-top button
   4.  Close mobile menu after a click
   5.  Scroll animations
   6.  Number counters
   7.  Project filter
   8.  Cookie banner
   9.  Footer year
   8b. Live project links
   10. Pre-select service on the contact form
   11. Contact form (EmailJS)
   ========================================================= */

/* ---------- 0. SETTINGS ----------
   Step 11 mein EmailJS account banane ke baad
   ye 3 values yahan paste karni hain. */
const GROWMATE_CONFIG = {
    emailjsPublicKey: 'PASTE_PUBLIC_KEY_HERE',
    emailjsServiceId: 'PASTE_SERVICE_ID_HERE',
    emailjsTemplateId: 'PASTE_TEMPLATE_ID_HERE',
    thankYouPage: 'thank-you.html',
    phone: '07913 174310',
    email: 'growmate35@gmail.com',

    /* LIVE PROJECT LINKS
       Paste each project's live website address here.
       Every "View Live" button for that project then appears by itself.
       Leave a link empty ('') to keep its buttons hidden. */
    liveLinks: {
        nexura: '',      // e.g. 'https://www.nexurainteriors.co.uk'
        alnasr: ''       // e.g. 'https://www.alnasrschool.com'
    }
};


document.addEventListener('DOMContentLoaded', function () {

    /* ---------- 1. JAVASCRIPT IS ON ----------
       CSS uses the "no-js" class to show content
       when JavaScript is turned off. */
    document.documentElement.classList.remove('no-js');


    /* ---------- 2. ACTIVE MENU LINK ---------- */
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';

    document.querySelectorAll('.site-nav .nav-link, .site-nav .dropdown-item').forEach(function (link) {
        if (link.getAttribute('href') === currentPage) {
            link.classList.add('active');
            link.setAttribute('aria-current', 'page');
        }
    });

    // Service pages light up the "Services" menu item
    if (currentPage === 'services.html' || currentPage.startsWith('service-')) {
        const servicesToggle = document.querySelector('.site-nav .dropdown-toggle');
        if (servicesToggle) servicesToggle.classList.add('active');
    }

    // Case study pages light up the "Projects" menu item
    if (currentPage.startsWith('project-')) {
        const projectsLink = document.querySelector('.site-nav .nav-link[href="projects.html"]');
        if (projectsLink) projectsLink.classList.add('active');
    }


    /* ---------- 3. NAVBAR SHADOW + BACK-TO-TOP ---------- */
    const nav = document.querySelector('.site-nav');
    const topButton = document.getElementById('backToTop');

    function onScroll() {
        const y = window.scrollY || document.documentElement.scrollTop;
        if (nav) nav.classList.toggle('scrolled', y > 20);
        if (topButton) topButton.classList.toggle('show', y > 500);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (topButton) {
        topButton.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }


    /* ---------- 4. CLOSE MOBILE MENU AFTER A CLICK ---------- */
    const menu = document.getElementById('mainMenu');
    if (menu) {
        menu.querySelectorAll('a:not(.dropdown-toggle)').forEach(function (link) {
            link.addEventListener('click', function () {
                if (menu.classList.contains('show') && window.bootstrap) {
                    window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
                }
            });
        });
    }


    /* ---------- 5. SCROLL ANIMATIONS ---------- */
    const revealItems = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealItems.forEach(function (item) { revealObserver.observe(item); });
    } else {
        revealItems.forEach(function (item) { item.classList.add('in'); });
    }


    /* ---------- 6. NUMBER COUNTERS ----------
       Use: <span data-count="24" data-suffix="h">0</span> */
    const counters = document.querySelectorAll('[data-count]');

    function runCounter(el) {
        const target = parseInt(el.getAttribute('data-count'), 10) || 0;
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 1400;
        let startTime = null;

        function tick(time) {
            if (!startTime) startTime = time;
            const progress = Math.min((time - startTime) / duration, 1);
            el.textContent = Math.floor(progress * target) + suffix;
            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                el.textContent = target + suffix;
            }
        }
        requestAnimationFrame(tick);
    }

    if ('IntersectionObserver' in window) {
        const counterObserver = new IntersectionObserver(function (entries, observer) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    runCounter(entry.target);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(function (el) { counterObserver.observe(el); });
    } else {
        counters.forEach(function (el) {
            el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || '');
        });
    }


    /* ---------- 7. PROJECT FILTER ----------
       Buttons: <button class="filter-btn" data-filter="website">
       Items:   <div class="filter-item" data-category="website booking">
       One item can have more than one category (space between). */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const filterItems = document.querySelectorAll('.filter-item');

    filterButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            const filter = button.getAttribute('data-filter');

            filterButtons.forEach(function (b) {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            button.classList.add('active');
            button.setAttribute('aria-pressed', 'true');

            filterItems.forEach(function (item) {
                const categories = (item.getAttribute('data-category') || '').split(' ');
                const show = filter === 'all' || categories.includes(filter);
                item.classList.toggle('is-hidden', !show);
            });
        });
    });


    /* ---------- 8. COOKIE BANNER ---------- */
    const banner = document.getElementById('cookieBanner');

    if (banner) {
        let savedChoice = null;
        try { savedChoice = localStorage.getItem('growmate_cookie_choice'); } catch (e) { savedChoice = null; }

        if (!savedChoice) {
            setTimeout(function () { banner.classList.add('show'); }, 1200);
        }

        banner.querySelectorAll('[data-cookie]').forEach(function (button) {
            button.addEventListener('click', function () {
                try { localStorage.setItem('growmate_cookie_choice', button.getAttribute('data-cookie')); } catch (e) { /* ignore */ }
                banner.classList.remove('show');
            });
        });
    }


    /* ---------- 8b. LIVE PROJECT LINKS ----------
       Buttons look like: <a data-live-link="nexura" ...>View Live</a> */
    document.querySelectorAll('[data-live-link]').forEach(function (button) {
        const url = GROWMATE_CONFIG.liveLinks[button.getAttribute('data-live-link')];
        if (url) {
            button.setAttribute('href', url);
            button.setAttribute('target', '_blank');
            button.setAttribute('rel', 'noopener');
            button.classList.remove('is-hidden-link');
        } else {
            button.classList.add('is-hidden-link');
        }
    });


    /* ---------- 9. FOOTER YEAR ---------- */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();


    /* ---------- 10. PRE-SELECT SERVICE ON THE CONTACT FORM ----------
       A link like contact.html?service=websites
       picks "Business Website" in the form automatically. */
    const serviceSelect = document.getElementById('service');

    if (serviceSelect) {
        const params = new URLSearchParams(window.location.search);
        const wanted = params.get('service');
        if (wanted) {
            const option = serviceSelect.querySelector('option[data-key="' + wanted + '"]');
            if (option) option.selected = true;
        }
    }


    /* ---------- 11. CONTACT FORM (EmailJS) ----------
       1. Checks the fields
       2. Sends the form to EmailJS
       3. EmailJS emails you + sends the auto-reply to the client
       4. Opens the thank-you page */
    const form = document.getElementById('contactForm');

    if (form) {
        const status = document.getElementById('formStatus');
        const submitButton = form.querySelector('button[type="submit"]');
        const buttonText = submitButton.querySelector('.btn-text');

        function showStatus(message, type) {
            status.textContent = message;
            status.className = 'form-status ' + type;
        }

        function setLoading(isLoading) {
            submitButton.disabled = isLoading;
            submitButton.classList.toggle('is-loading', isLoading);
            if (buttonText) buttonText.textContent = isLoading ? 'Sending...' : 'Send Message';
        }

        const keysAdded = !GROWMATE_CONFIG.emailjsPublicKey.startsWith('PASTE_');

        if (window.emailjs && keysAdded) {
            window.emailjs.init({ publicKey: GROWMATE_CONFIG.emailjsPublicKey });
        }

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            status.className = 'form-status';

            // a) Spam check: real people never fill the hidden field
            const trap = form.querySelector('.hp-field input');
            if (trap && trap.value !== '') {
                window.location.href = GROWMATE_CONFIG.thankYouPage;
                return;
            }

            // b) Field check
            if (!form.checkValidity()) {
                form.classList.add('was-validated');
                const firstInvalid = form.querySelector(':invalid');
                if (firstInvalid) firstInvalid.focus();
                return;
            }

            // c) Keys missing or EmailJS not loaded
            if (!window.emailjs || !keysAdded) {
                showStatus('The form is not set up yet. Please call ' + GROWMATE_CONFIG.phone +
                    ' or email ' + GROWMATE_CONFIG.email + '.', 'error');
                return;
            }

            // d) Send
            setLoading(true);

            window.emailjs.sendForm(
                GROWMATE_CONFIG.emailjsServiceId,
                GROWMATE_CONFIG.emailjsTemplateId,
                form
            )
                .then(function () {
                    form.reset();
                    window.location.href = GROWMATE_CONFIG.thankYouPage;
                })
                .catch(function (error) {
                    console.error('EmailJS error:', error);
                    setLoading(false);
                    showStatus('Sorry, your message could not be sent. Please call ' +
                        GROWMATE_CONFIG.phone + ' or email ' + GROWMATE_CONFIG.email + '.', 'error');
                });
        });
    }

});