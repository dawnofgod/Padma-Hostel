/* ============================================================
   Padma Hostel - Events & Updates page
   Reads the posts from js/events-data.js and shows them as cards.
   Each post is a small square tile (picture, category, title, date).
   Clicking a tile opens a popup with the caption, links to the
   Facebook / Instagram post and share buttons.
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    const CATEGORIES = {
        achievement: { label: 'Achievement', icon: 'fa-trophy' },
        festival:    { label: 'Festival', icon: 'fa-star' },
        news:        { label: 'News', icon: 'fa-bullhorn' }
    };
    const HOSTELS = { boys: 'Padma Boys Hostel', girls: 'Padma Girls Hostel', both: 'Padma Boys & Girls Hostel' };
    const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
                    'August', 'September', 'October', 'November', 'December'];

    let posts = [];
    const active = { hostel: 'all', category: 'all' };

    function escapeHTML(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[c]);
    }

    // Only allow normal web links or files from this site as photos.
    function safePhoto(url) {
        url = String(url || '').trim();
        return /^https:\/\/[^\s"'<>]+$/i.test(url) || /^images\/[\w\-./]+$/i.test(url) ? url : '';
    }
    function safeLink(url, host) {
        url = String(url || '').trim();
        const re = new RegExp('^https://(www\\.|web\\.|m\\.)?' + host.replace('.', '\\.') + '/[^\\s"\'<>]+$', 'i');
        return re.test(url) ? url : '';
    }

    function formatDate(post) {
        if (post.dateText) return post.dateText;
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(post.date || '');
        if (!m) return '';
        return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
    }

    function isVideo(url) {
        return /\/(reel|videos|watch)\b|\/share\/[vr]\//i.test(url || '');
    }

    function actionsHTML(post, index) {
        if (!post.facebook && !post.instagram) return '';
        const fbLink = (url, label, icon) =>
            `<a class="event-link event-link-fb" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer"><i class="${icon}"></i> ${label}</a>`;
        const links =
            (post.facebook ? (isVideo(post.facebook)
                ? fbLink(post.facebook, 'Watch on Facebook', 'fas fa-play-circle')
                : fbLink(post.facebook, 'View on Facebook', 'fab fa-facebook')) : '') +
            (post.video ? fbLink(post.video, 'Watch video', 'fas fa-play-circle') : '') +
            (post.instagram ? `<a class="event-link event-link-ig" href="${escapeHTML(post.instagram)}" target="_blank" rel="noopener noreferrer"><i class="fab fa-instagram"></i> View on Instagram</a>` : '');
        const shareUrl = post.facebook || post.instagram;
        const share =
            `<div class="event-share">` +
                `<a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook" title="Share on Facebook"><i class="fab fa-facebook-f"></i></a>` +
                `<a href="https://wa.me/?text=${encodeURIComponent(post.title + ' - ' + shareUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" title="Share on WhatsApp"><i class="fab fa-whatsapp"></i></a>` +
                `<button type="button" data-copy="${index}" aria-label="Copy link" title="Copy link"><i class="fas fa-link"></i></button>` +
            `</div>`;
        return `<div class="event-actions"><div class="event-links">${links}</div>${share}</div>`;
    }

    // Joint posts are labelled with both hostels.
    function hostelLabels(hostel) {
        // short labels so everything fits on one line in the small box
        const SHORT = { boys: 'Boys Hostel', girls: 'Girls Hostel' };
        const keys = hostel === 'both' ? ['boys', 'girls'] : [hostel];
        return keys.map(k => `<span class="event-hostel" title="${escapeHTML(HOSTELS[k])}">${SHORT[k]}</span>`).join('');
    }

    function postImage(post) {
        return post.photos[0] || post.thumb || '';
    }

    function captionHTML(post) {
        return String(post.text || '').split(/\n\s*\n/)
            .filter(p => p.trim())
            .map(p => `<p>${escapeHTML(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');
    }

    // Small square tile: picture, category, title, date. Click opens the details.
    function buildCard(post, index) {
        const cat = CATEGORIES[post.category];
        const img = postImage(post);
        const video = isVideo(post.facebook);
        return `
            <article class="event-card event-tile event-cover-${post.category}" data-open="${index}" tabindex="0" role="button" aria-label="${escapeHTML(post.title)}">
                ${img ? `<img src="${escapeHTML(img)}" alt="" loading="lazy">` : `<i class="fas ${cat.icon} event-cover-icon"></i>`}
                <span class="event-tag event-tag-${post.category} event-tile-tag"><i class="fas ${cat.icon}"></i> ${cat.label}</span>
                ${video ? '<span class="event-thumb-play"><i class="fas fa-play"></i></span>' : ''}
                <div class="event-tile-info">
                    <h3>${escapeHTML(post.title)}</h3>
                    <div class="event-tile-sub">
                        <span><i class="far fa-calendar-alt"></i> ${escapeHTML(formatDate(post))}</span>
                        <span class="event-tile-hostels">${hostelLabels(post.hostel)}</span>
                    </div>
                </div>
            </article>`;
    }

    /* ---------- details popup ---------- */

    let modal;

    function buildModal() {
        modal = document.createElement('div');
        modal.className = 'event-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.hidden = true;
        modal.innerHTML = '<div class="event-modal-box"><button type="button" class="event-modal-close" aria-label="Close"><i class="fas fa-times"></i></button><div class="event-modal-content"></div></div>';
        document.body.appendChild(modal);
        modal.addEventListener('click', e => {
            if (e.target === modal || e.target.closest('.event-modal-close')) { closeModal(); return; }
            const copy = e.target.closest('[data-copy]');
            if (copy) {
                const post = posts[Number(copy.dataset.copy)];
                copyLink(copy, post.facebook || post.instagram);
                return;
            }
            const photo = e.target.closest('[data-event]');
            if (photo && app.openPhotos) {
                const post = posts[Number(photo.dataset.event)];
                app.openPhotos(post.photos.map(src => ({ src, alt: post.title })), 0);
            }
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && !modal.hidden && !document.querySelector('.lightbox.open')) closeModal();
        }, true);   // runs before the photo viewer's own Esc handler
    }

    function openModal(index) {
        const post = posts[index];
        const cat = CATEGORIES[post.category];
        const img = postImage(post);
        let media = '';
        if (post.photos.length) {
            media = `<div class="event-modal-media" data-event="${index}"><img src="${escapeHTML(img)}" alt="${escapeHTML(post.title)}"></div>`;
        } else if (img) {
            const url = post.facebook || post.video || post.instagram;
            const play = isVideo(post.facebook) ? '<span class="event-thumb-play"><i class="fas fa-play"></i></span>' : '';
            media = `<a class="event-modal-media" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer"><img src="${escapeHTML(img)}" alt="${escapeHTML(post.title)}">${play}</a>`;
        }
        modal.querySelector('.event-modal-content').innerHTML = `
            ${media}
            <div class="event-modal-body">
                <div class="event-meta">
                    <span class="event-tag event-tag-${post.category}"><i class="fas ${cat.icon}"></i> ${cat.label}</span>
                    ${hostelLabels(post.hostel)}
                </div>
                <h3>${escapeHTML(post.title)}</h3>
                <div class="event-date"><i class="far fa-calendar-alt"></i> ${escapeHTML(formatDate(post))}</div>
                <div class="event-text">${captionHTML(post)}</div>
                ${actionsHTML(post, index)}
            </div>`;
        modal.hidden = false;
        document.body.classList.add('lightbox-open');
        modal.querySelector('.event-modal-close').focus();
    }

    function closeModal() {
        modal.hidden = true;
        document.body.classList.remove('lightbox-open');
    }

    /* ---------- list + filters ---------- */

    function render() {
        const list = document.getElementById('eventsList');
        const empty = document.getElementById('eventsEmpty');
        const shown = posts
            .map((p, i) => ({ p, i }))
            // "both" posts show under Boys and under Girls
            .filter(x => active.hostel === 'all' || x.p.hostel === active.hostel || x.p.hostel === 'both')
            .filter(x => active.category === 'all' || x.p.category === active.category);
        list.innerHTML = shown.map(x => buildCard(x.p, x.i)).join('');
        // "All" shows every post in one sliding row of equal boxes;
        // the other categories show a centred grid.
        // Phones: always one sliding row. Computers: sliding row when no
        // category is picked, otherwise a centred grid.
        const phone = window.matchMedia('(max-width: 600px)').matches;
        list.classList.toggle('is-slider', phone || active.category === 'all');
        list.scrollLeft = 0;
        updateSliderButtons();
        empty.hidden = shown.length > 0;
        empty.querySelector('h3').textContent = posts.length ? 'Nothing here yet' : 'Updates coming soon';
    }

    /* ---------- slider (All) ---------- */

    function updateSliderButtons() {
        const list = document.getElementById('eventsList');
        const prev = document.getElementById('eventsPrev');
        const next = document.getElementById('eventsNext');
        if (!prev || !next) return;
        const slider = list.classList.contains('is-slider');
        const max = list.scrollWidth - list.clientWidth;
        prev.hidden = !slider || list.scrollLeft <= 4;
        next.hidden = !slider || list.scrollLeft >= max - 4;
    }

    function slide(dir) {
        const list = document.getElementById('eventsList');
        const card = list.querySelector('.event-card');
        const step = card ? card.getBoundingClientRect().width + 24 : list.clientWidth;
        const perView = Math.max(1, Math.floor(list.clientWidth / step));
        list.scrollBy({ left: dir * step * perView, behavior: 'smooth' });
    }

    function copyLink(btn, url) {
        const done = () => {
            btn.innerHTML = '<i class="fas fa-check"></i>';
            setTimeout(() => { btn.innerHTML = '<i class="fas fa-link"></i>'; }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(done, () => window.prompt('Copy this link:', url));
        } else {
            window.prompt('Copy this link:', url);
        }
    }

    function initEvents() {
        const list = document.getElementById('eventsList');
        if (!list) return;

        posts = (app.EVENTS || [])
            .filter(p => p && p.title)
            .map(p => Object.assign({}, p, {
                category: CATEGORIES[p.category] ? p.category : 'news',
                hostel: HOSTELS[p.hostel] ? p.hostel : 'both',
                photos: (Array.isArray(p.photos) ? p.photos : []).map(safePhoto).filter(Boolean),
                thumb: safePhoto(p.thumb),
                facebook: safeLink(p.facebook, 'facebook.com'),
                instagram: safeLink(p.instagram, 'instagram.com'),
                video: safeLink(p.video, 'facebook.com')
            }))
            .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

        // Hide the filter buttons and follow box until there are posts.
        const filters = document.getElementById('eventsFilters');
        filters.hidden = posts.length === 0;
        const follow = document.getElementById('eventsFollow');
        if (follow) follow.hidden = posts.length === 0;

        filters.addEventListener('click', e => {
            const btn = e.target.closest('.events-filter');
            if (!btn) return;
            const group = btn.closest('.events-filter-group');
            // Phones have no "All" button: tapping a chosen button again
            // unselects it (= show all). Computers keep the "All" buttons.
            const turningOff = btn.classList.contains('active') && btn.dataset.filter !== 'all';
            const pick = turningOff ? group.querySelector('[data-filter="all"]') : btn;
            group.querySelectorAll('.events-filter').forEach(b => b.classList.toggle('active', b === pick));
            active[group.dataset.group] = pick ? pick.dataset.filter : 'all';
            render();
        });

        buildModal();
        list.addEventListener('click', e => {
            const tile = e.target.closest('[data-open]');
            if (tile) openModal(Number(tile.dataset.open));
        });
        list.addEventListener('keydown', e => {
            const tile = e.target.closest('[data-open]');
            if (tile && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openModal(Number(tile.dataset.open)); }
        });

        // The slider arrows need the page to be visible to measure.
        document.addEventListener('padma:pagechange', e => {
            if (e.detail.page === 'events') setTimeout(updateSliderButtons, 50);
        });

        document.getElementById('eventsPrev').addEventListener('click', () => slide(-1));
        document.getElementById('eventsNext').addEventListener('click', () => slide(1));
        list.addEventListener('scroll', updateSliderButtons, { passive: true });
        window.addEventListener('resize', updateSliderButtons);
        // switching between phone and computer layout (e.g. rotating a tablet)
        window.matchMedia('(max-width: 600px)').addEventListener('change', render);

        render();
    }

    app.initEvents = initEvents;
})(window.PadmaHostel);
