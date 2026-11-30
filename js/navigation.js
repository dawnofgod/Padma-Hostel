/* ============================================================
   Padma Hostel - page navigation and mobile menu
   Each section has its own address that can be shared and found
   on Google:
     /               Padma Hostel (both hostels)
     /boys-hostel/   Padma Boys Hostel
     /girls-hostel/  Padma Girls Hostel
     /events/        Events & Updates
     /contact/       Contact & booking
   Switching sections updates the address bar, page title and
   description, and the browser Back button works.
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    const MAIN_LOGO = 'https://iili.io/BPQ2KdB.png';
    const PAGES = ['home', 'boys', 'girls', 'events', 'contact'];

    function pageForPath(path) {
        const clean = '/' + String(path || '/').replace(/^\/+|\/+$/g, '').replace(/index\.html$/, '');
        const found = Array.from(document.querySelectorAll('.page[data-url]'))
            .find(p => p.dataset.url.replace(/\/+$/, '') === clean.replace(/\/+$/, ''));
        return found ? found.id.replace('page-', '') : 'home';
    }

    function updateHead(target) {
        if (!target) return;
        if (target.dataset.title) document.title = target.dataset.title;
        const desc = document.querySelector('meta[name="description"]');
        if (desc && target.dataset.description) desc.setAttribute('content', target.dataset.description);
        const canon = document.querySelector('link[rel="canonical"]');
        if (canon && target.dataset.url) canon.setAttribute('href', 'https://padmahostel.com.np' + target.dataset.url);
    }

    // options.push: add the page to browser history (default true)
    // options.scroll: scroll to the top (default true)
    function showPage(pageName, prefilledHostel, options) {
        if (PAGES.indexOf(pageName) === -1) return;
        options = Object.assign({ push: true, scroll: true }, options);

        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        const target = document.getElementById('page-' + pageName);
        if (target) target.classList.add('active');

        // address bar, title and description
        updateHead(target);
        if (options.push && target && target.dataset.url && location.pathname !== target.dataset.url) {
            history.pushState({ page: pageName }, '', target.dataset.url);
        }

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
        if (options.scroll) window.scrollTo({ top: 0, behavior: 'smooth' });

        document.dispatchEvent(new CustomEvent('padma:pagechange', { detail: { page: pageName } }));
    }

    function initNavigation() {
        // Any element with data-show-page="..." opens that page
        // (replaces the old inline onclick="showPage(...)" handlers).
        // Links keep their real address (for Google and "open in new tab");
        // a normal click switches the section without reloading.
        document.addEventListener('click', e => {
            const el = e.target.closest('[data-show-page]');
            if (!el) return;
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
            e.preventDefault();
            showPage(el.dataset.showPage, el.dataset.hostel);
        });

        // browser Back / Forward
        window.addEventListener('popstate', () => {
            showPage(pageForPath(location.pathname), null, { push: false });
        });

        // hamburger
        const hamburger = document.getElementById('hamburger');
        const navLinks = document.getElementById('navLinks');
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('open');
            hamburger.classList.toggle('open');
        });

        // open the section that matches the address (e.g. /girls-hostel/)
        const start = pageForPath(location.pathname);
        showPage(start, null, { push: false, scroll: false });
        history.replaceState({ page: start }, '', document.getElementById('page-' + start).dataset.url + location.search + location.hash);
    }

    app.showPage = showPage;
    app.pageForPath = pageForPath;
    app.initNavigation = initNavigation;
})(window.PadmaHostel);
