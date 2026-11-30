/* ============================================================
   Padma Hostel - reviews carousel
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    const AUTOPLAY_MS = 6000;
    const carouselState = {};

    // Escape text before putting it into HTML, so review text can never inject code.
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[c]);
    }

    function buildReviewSlide(r) {
        const stars = '★'.repeat(r.stars) + '☆'.repeat(5 - r.stars);
        return `
            <div class="review-slide">
                <div class="review-author">
                    <div class="review-avatar">${escapeHTML(r.initial)}</div>
                    <div class="review-name">${escapeHTML(r.name)}</div>
                </div>
                <div class="review-stars">${stars}</div>
                <p class="review-text">"${escapeHTML(r.text)}"</p>
                <div class="review-date">${escapeHTML(r.date)}</div>
            </div>
        `;
    }

    function initCarousel(key) {
        const data = app.REVIEWS[key];
        const track = document.getElementById(key + 'Track');
        const dotsEl = document.getElementById(key + 'Dots');
        if (!track || !data) return;
        track.innerHTML = data.map(buildReviewSlide).join('');
        dotsEl.innerHTML = data.map((_, i) =>
            `<span class="${i === 0 ? 'active' : ''}" data-review-dot="${key}" data-index="${i}"></span>`
        ).join('');
        carouselState[key] = { index: 0, total: data.length };
    }

    function renderCarousel(key) {
        const state = carouselState[key];
        const track = document.getElementById(key + 'Track');
        const dotsEl = document.getElementById(key + 'Dots');
        track.style.transform = `translateX(-${state.index * 100}%)`;
        Array.from(dotsEl.children).forEach((d, i) => d.classList.toggle('active', i === state.index));
    }

    function moveReview(key, dir) {
        const s = carouselState[key];
        if (!s) return;
        s.index = (s.index + dir + s.total) % s.total;
        renderCarousel(key);
    }

    function goReview(key, idx) {
        const s = carouselState[key];
        if (!s || idx < 0 || idx >= s.total) return;
        s.index = idx;
        renderCarousel(key);
    }

    function initCarousels() {
        initCarousel('boys');
        initCarousel('girls');

        // previous / next buttons and dots
        document.addEventListener('click', e => {
            const btn = e.target.closest('[data-review]');
            if (btn) { moveReview(btn.dataset.review, Number(btn.dataset.dir)); return; }
            const dot = e.target.closest('[data-review-dot]');
            if (dot) goReview(dot.dataset.reviewDot, Number(dot.dataset.index));
        });

        // auto-play
        setInterval(() => {
            ['boys', 'girls'].forEach(k => {
                if (carouselState[k]) moveReview(k, 1);
            });
        }, AUTOPLAY_MS);
    }

    app.initCarousels = initCarousels;
    app.moveReview = moveReview;
    app.goReview = goReview;
})(window.PadmaHostel);
