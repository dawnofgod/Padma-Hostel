/* ============================================================
   Padma Hostel - start-up (runs after all other scripts load)
   ============================================================ */
'use strict';

(function (app) {
    // footer year
    document.getElementById('year').textContent = new Date().getFullYear();

    app.initNavigation();
    app.initCarousels();
    app.initContactForm();
    app.initGallery();
    app.initEvents();
    app.initPopup();
    app.initWhatsApp();

    // Keep the old global name working (for anything that still calls showPage directly).
    window.showPage = app.showPage;
})(window.PadmaHostel);
