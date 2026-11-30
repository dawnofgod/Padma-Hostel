/* ============================================================
   Padma Hostel - welcome popup
   Settings are in js/popup-data.js.
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    const STORE_KEY = 'padmaPopupClosedAt';
    let box;

    // Browser storage can be unavailable (private mode etc.) - never let that break the page.
    function closedRecently(hours) {
        try {
            const t = Number(localStorage.getItem(STORE_KEY));
            return t && (Date.now() - t) < hours * 3600 * 1000;
        } catch (e) { return false; }
    }
    function rememberClosed() {
        try { localStorage.setItem(STORE_KEY, String(Date.now())); } catch (e) { /* ignore */ }
    }

    function safeLink(url) {
        url = String(url || '').trim();
        return /^\/[\w\-/]*$/.test(url) || /^https:\/\/[^\s"'<>]+$/i.test(url) ? url : '/contact/';
    }
    function safeImage(url) {
        url = String(url || '').trim();
        return /^images\/[\w\-./]+$/i.test(url) || /^https:\/\/[^\s"'<>]+$/i.test(url) ? url : '';
    }

    function close() {
        if (!box) return;
        box.classList.remove('open');
        document.body.classList.remove('lightbox-open');
        rememberClosed();
        setTimeout(() => { if (box) box.hidden = true; }, 250);
    }

    function go(link) {
        close();
        // pages of this site switch without reloading
        if (link.charAt(0) === '/' && app.pageForPath && app.showPage) {
            app.showPage(app.pageForPath(link));
        } else {
            window.open(link, '_blank', 'noopener,noreferrer');
        }
    }

    function build(cfg) {
        const link = safeLink(cfg.link);
        const external = link.charAt(0) !== '/';
        const target = external ? ' target="_blank" rel="noopener noreferrer"' : '';

        box = document.createElement('div');
        box.className = 'promo-popup';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.setAttribute('aria-label', cfg.alt || 'Announcement');
        box.innerHTML =
            '<div class="promo-box">' +
                '<button type="button" class="promo-close" aria-label="Close"><i class="fas fa-times"></i></button>' +
                '<a class="promo-image" href="' + link + '"' + target + '><img alt=""></a>' +
                '<a class="promo-btn" href="' + link + '"' + target + '></a>' +
            '</div>';
        const img = box.querySelector('img');
        img.src = safeImage(cfg.image);
        img.alt = cfg.alt || '';
        box.querySelector('.promo-btn').textContent = cfg.buttonText || 'Learn more';
        document.body.appendChild(box);

        box.addEventListener('click', e => {
            if (e.target === box || e.target.closest('.promo-close')) { close(); return; }
            const a = e.target.closest('a');
            if (a && !external) { e.preventDefault(); go(link); }
            else if (a) { close(); }
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && box && box.classList.contains('open')) close();
        });
    }

    function initPopup() {
        const cfg = app.POPUP;
        if (!cfg || !cfg.enabled || !safeImage(cfg.image)) return;
        if (closedRecently(Number(cfg.hideForHours) || 24)) return;

        setTimeout(() => {
            // don't interrupt if another window (photo viewer, event details) is already open
            if (document.querySelector('.lightbox.open, .event-modal:not([hidden])')) return;
            build(cfg);
            // show only once the picture has loaded, so it never appears empty
            const img = box.querySelector('img');
            const show = () => {
                box.hidden = false;
                requestAnimationFrame(() => box.classList.add('open'));
                document.body.classList.add('lightbox-open');
                box.querySelector('.promo-close').focus();
            };
            if (img.complete && img.naturalWidth) show();
            else { img.addEventListener('load', show, { once: true }); img.addEventListener('error', () => box.remove(), { once: true }); }
        }, (Number(cfg.delaySeconds) || 1.5) * 1000);
    }

    app.initPopup = initPopup;
})(window.PadmaHostel);
