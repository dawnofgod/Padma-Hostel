/* ============================================================
   Padma Hostel - page navigation and mobile menu
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    const MAIN_LOGO = 'https://iili.io/BPQ2KdB.png';
    const PAGES = ['home', 'boys', 'girls', 'events', 'contact'];

    function showPage(pageName, prefilledHostel) {
        if (PAGES.indexOf(pageName) === -1) return;

        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        const target = document.getElementById('page-' + pageName);
        if (target) target.classList.add('active');

        // active nav link
        document.querySelectorAll('.nav-link').forEach(a => {
            a.classList.toggle('active', a.dataset.page === pageName);
        });

        // theme
        document.body.classList.remove('theme-boys', 'theme-girls', 'theme-contact');
        if (pageName === 'boys') document.body.classList.add('theme-boys');
        else if (pageName === 'girls') document.body.classList.add('theme-girls');
        else if (pageName === 'contact') document.body.classList.add('theme-contact');

        // header logo - always use the main Padma Hostel logo
        document.getElementById('navLogo').src = MAIN_LOGO;

        // pre-fill hostel preference if passed (from Book Your Stay)
        if (pageName === 'contact' && prefilledHostel) {
            const sel = document.getElementById('hostel');
            if (sel) {
                if (prefilledHostel === 'Girls Hostel') {
                    sel.value = 'Girls Hostel - Phase 1 (Pulchowk)';
                } else if (prefilledHostel === 'Boys Hostel') {
                    sel.value = 'Boys Hostel';
                } else {
                    sel.value = prefilledHostel;
                }
            }
        }

        // close mobile menu
        document.getElementById('navLinks').classList.remove('open');
        document.getElementById('hamburger').classList.remove('open');
        window.scrollTo({ top: 0, behavior: 'smooth' });

        document.dispatchEvent(new CustomEvent('padma:pagechange', { detail: { page: pageName } }));
    }

    function initNavigation() {
        // Any element with data-show-page="..." opens that page
        // (replaces the old inline onclick="showPage(...)" handlers).
        document.addEventListener('click', e => {
            const el = e.target.closest('[data-show-page]');
            if (!el) return;
            showPage(el.dataset.showPage, el.dataset.hostel);
        });

        // hamburger
        const hamburger = document.getElementById('hamburger');
        const navLinks = document.getElementById('navLinks');
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('open');
            hamburger.classList.toggle('open');
        });

        document.querySelector('.nav-link[data-page="home"]').classList.add('active');
    }

    app.showPage = showPage;
    app.initNavigation = initNavigation;
})(window.PadmaHostel);
