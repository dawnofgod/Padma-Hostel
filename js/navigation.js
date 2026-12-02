/* ============================================================
   Padma Hostel - page navigation and mobile menu
   Each page is its own address (and its own file, so Google lists
   each one separately):
     /               Padma Hostel (both hostels)
     /boys-hostel/   Padma Boys Hostel
     /girls-hostel/  Padma Girls Hostel
     /events/        Events & Updates
     /contact/       Contact & booking
   Menu links are normal links to those addresses. "Book Your Stay"
   opens /contact/?hostel=... so the form is pre-filled.
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    const MAIN_LOGO = 'https://iili.io/BPQ2KdB.png';
    const URLS = {
        home: '/',
        boys: '/boys-hostel/',
        girls: '/girls-hostel/',
        events: '/events/',
        contact: '/contact/'
    };

    function pageForPath(path) {
        const clean = '/' + String(path || '/').replace(/^\/+|\/+$/g, '').replace(/index\.html$/, '').replace(/\/+$/, '');
        const key = Object.keys(URLS).find(k => URLS[k].replace(/\/+$/, '') === clean.replace(/\/+$/, ''));
        return key || 'home';
    }

    function prefillHostel(value) {
        const sel = document.getElementById('hostel');
        if (!sel || !value) return;
        if (value === 'Girls Hostel') sel.value = 'Girls Hostel - Phase 1 (Pulchowk)';
        else if (value === 'Boys Hostel') sel.value = 'Boys Hostel';
        else sel.value = value;
    }

    // Set up the page shown in this file: active menu link, colour theme.
    function markPage(pageName) {
        document.querySelectorAll('.nav-link').forEach(a => {
            a.classList.toggle('active', a.dataset.page === pageName);
        });
        document.body.classList.remove('theme-boys', 'theme-girls', 'theme-contact');
        if (pageName === 'boys') document.body.classList.add('theme-boys');
        else if (pageName === 'girls') document.body.classList.add('theme-girls');
        else if (pageName === 'contact') document.body.classList.add('theme-contact');
        const logo = document.getElementById('navLogo');
        if (logo) logo.src = MAIN_LOGO;
    }

    function closeMenu() {
        document.getElementById('navLinks').classList.remove('open');
        document.getElementById('hamburger').classList.remove('open');
    }

    // Go to another page (a normal page load), optionally pre-filling the booking form.
    function showPage(pageName, prefilledHostel) {
        if (!URLS[pageName]) return;
        const here = document.getElementById('page-' + pageName);
        if (here) {                       // already on that page
            if (pageName === 'contact') prefillHostel(prefilledHostel);
            closeMenu();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        let url = URLS[pageName];
        if (pageName === 'contact' && prefilledHostel) url += '?hostel=' + encodeURIComponent(prefilledHostel);
        location.href = url;
    }

    function initNavigation() {
        // Menu and footer links are real links. Buttons that carry a hostel
        // choice (Book Your Stay), links to the page already open, and
        // buttons without an address are handled here.
        document.addEventListener('click', e => {
            const el = e.target.closest('[data-show-page]');
            if (!el) return;
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
            const page = el.dataset.showPage;
            if (el.dataset.hostel || document.getElementById('page-' + page) || !el.getAttribute('href')) {
                e.preventDefault();
                showPage(page, el.dataset.hostel);
            }
        });

        const hamburger = document.getElementById('hamburger');
        const navLinks = document.getElementById('navLinks');
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('open');
            hamburger.classList.toggle('open');
        });

        const current = document.querySelector('.page.active') || document.querySelector('.page');
        const pageName = current ? current.id.replace('page-', '') : pageForPath(location.pathname);
        markPage(pageName);
        if (pageName === 'contact') {
            prefillHostel(new URLSearchParams(location.search).get('hostel'));
        }
        document.dispatchEvent(new CustomEvent('padma:pagechange', { detail: { page: pageName } }));
    }

    app.showPage = showPage;
    app.pageForPath = pageForPath;
    app.initNavigation = initNavigation;
})(window.PadmaHostel);
