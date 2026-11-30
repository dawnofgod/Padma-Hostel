/* ============================================================
   Padma Hostel - gallery full-photo view
   Click a gallery photo to see it full size.
   Close: X button, click outside the photo, or Esc.
   Next / previous: arrow buttons, keyboard arrows, or swipe on phones.
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    let box, imgEl, captionEl;
    let photos = [];
    let current = 0;
    let touchStartX = null;

    // Ask Unsplash for a bigger version; other image hosts are used as-is.
    function fullSizeUrl(src) {
        return src.indexOf('images.unsplash.com') !== -1 ? src.replace(/w=\d+/, 'w=1800') : src;
    }

    function buildLightbox() {
        box = document.createElement('div');
        box.className = 'lightbox';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-modal', 'true');
        box.setAttribute('aria-hidden', 'true');
        box.innerHTML =
            '<button class="lightbox-close" type="button" aria-label="Close"><i class="fas fa-times"></i></button>' +
            '<button class="lightbox-prev" type="button" aria-label="Previous photo"><i class="fas fa-chevron-left"></i></button>' +
            '<img class="lightbox-img" alt="">' +
            '<div class="lightbox-caption"></div>' +
            '<button class="lightbox-next" type="button" aria-label="Next photo"><i class="fas fa-chevron-right"></i></button>';
        document.body.appendChild(box);

        imgEl = box.querySelector('.lightbox-img');
        captionEl = box.querySelector('.lightbox-caption');

        box.querySelector('.lightbox-close').addEventListener('click', close);
        box.querySelector('.lightbox-prev').addEventListener('click', () => step(-1));
        box.querySelector('.lightbox-next').addEventListener('click', () => step(1));
        // click on the dark background closes
        box.addEventListener('click', e => { if (e.target === box) close(); });

        box.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
        box.addEventListener('touchend', e => {
            if (touchStartX === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
            touchStartX = null;
        });
    }

    function show() {
        const photo = photos[current];
        imgEl.src = fullSizeUrl(photo.src);
        imgEl.alt = photo.alt;
        captionEl.textContent = photo.alt + '  (' + (current + 1) + ' / ' + photos.length + ')';
        const several = photos.length > 1;
        box.querySelector('.lightbox-prev').style.display = several ? '' : 'none';
        box.querySelector('.lightbox-next').style.display = several ? '' : 'none';
    }

    function open(item) {
        const grid = item.closest('.gallery-grid');
        openPhotos(
            Array.from(grid.querySelectorAll('.gallery-item img')).map(i => ({ src: i.src, alt: i.alt })),
            Array.from(grid.querySelectorAll('.gallery-item')).indexOf(item)
        );
    }

    // Open any list of photos ({src, alt}) starting at index (also used by the Events page).
    function openPhotos(list, index) {
        if (!list || !list.length) return;
        photos = list;
        current = Math.min(Math.max(index || 0, 0), list.length - 1);
        show();
        box.classList.add('open');
        box.setAttribute('aria-hidden', 'false');
        document.body.classList.add('lightbox-open');
        box.querySelector('.lightbox-close').focus();
    }

    function close() {
        box.classList.remove('open');
        box.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('lightbox-open');
    }

    function step(dir) {
        current = (current + dir + photos.length) % photos.length;
        show();
    }

    // Phones: the gallery is a swipe slider (see CSS); these dots show the position.
    function setupSliderDots() {
        document.querySelectorAll('.gallery-grid').forEach(grid => {
            const items = grid.querySelectorAll('.gallery-item');
            if (items.length < 2) return;
            const dots = document.createElement('div');
            dots.className = 'gallery-dots';
            dots.setAttribute('aria-hidden', 'true');
            dots.innerHTML = Array.from(items).map((_, i) => `<span${i === 0 ? ' class="active"' : ''}></span>`).join('');
            grid.after(dots);
            let ticking = false;
            grid.addEventListener('scroll', () => {
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(() => {
                    const step = items[0].getBoundingClientRect().width + 12;
                    const max = grid.scrollWidth - grid.clientWidth;
                    const idx = grid.scrollLeft >= max - 4 ? items.length - 1 : Math.round(grid.scrollLeft / step);
                    Array.from(dots.children).forEach((d, i) => d.classList.toggle('active', i === idx));
                    ticking = false;
                });
            }, { passive: true });
        });
    }

    function initGallery() {
        buildLightbox();
        setupSliderDots();

        document.addEventListener('click', e => {
            const item = e.target.closest('.gallery-item');
            if (item) open(item);
        });

        document.addEventListener('keydown', e => {
            if (!box.classList.contains('open')) return;
            if (e.key === 'Escape') close();
            else if (e.key === 'ArrowRight') step(1);
            else if (e.key === 'ArrowLeft') step(-1);
        });
    }

    app.initGallery = initGallery;
    app.openPhotos = openPhotos;
})(window.PadmaHostel);
