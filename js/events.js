/* ============================================================
   Padma Hostel - Events & Updates page
   Reads the posts from js/events-data.js and shows them as cards.
   Each post is a small card: photo(s), title, date, caption
   (long captions get "Read more"), links to the Facebook /
   Instagram post and share buttons.
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    const CATEGORIES = {
        achievement: { label: 'Achievement', icon: 'fa-trophy' },
        festival:    { label: 'Festival & Celebration', icon: 'fa-star' },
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

    function photosHTML(post, index) {
        const photos = post.photos;
        if (!photos.length) return '';
        let html =
            `<div class="event-photo" data-event="${index}" data-photo="0">` +
                `<img src="${escapeHTML(photos[0])}" alt="${escapeHTML(post.title)}" loading="lazy">` +
                (photos.length > 1 ? `<span class="event-photo-count"><i class="far fa-images"></i> ${photos.length}</span>` : '') +
            `</div>`;
        if (photos.length > 1) {
            html += '<div class="event-thumbs">' + photos.slice(1, 5).map((src, i) =>
                `<div class="event-thumb" data-event="${index}" data-photo="${i + 1}">` +
                    `<img src="${escapeHTML(src)}" alt="${escapeHTML(post.title)}" loading="lazy">` +
                `</div>`).join('') + '</div>';
        }
        return html;
    }

    function isVideo(url) {
        return /\/(reel|videos|watch)\b|\/share\/[vr]\//i.test(url || '');
    }

    // Posts without their own photo get a coloured cover of the same size,
    // so every box lines up. Video posts get a play button that opens the video.
    function coverHTML(post) {
        const cat = CATEGORIES[post.category];
        const url = post.facebook || post.video || post.instagram;
        const video = isVideo(post.facebook) || !!post.video;
        const inner =
            `<i class="fas ${cat.icon} event-cover-icon"></i>` +
            (video ? `<span class="event-cover-play"><i class="fas fa-play"></i></span><span class="event-cover-label">Watch video</span>` : '');
        return url
            ? `<a class="event-cover event-cover-${post.category}" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(post.title)}">${inner}</a>`
            : `<div class="event-cover event-cover-${post.category}">${inner}</div>`;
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
        const names = hostel === 'both' ? [HOSTELS.boys, HOSTELS.girls] : [HOSTELS[hostel]];
        return names.map(n => `<span class="event-hostel">${escapeHTML(n)}</span>`).join('');
    }

    function buildCard(post, index) {
        const cat = CATEGORIES[post.category];
        const paragraphs = String(post.text || '').split(/\n\s*\n/)
            .filter(p => p.trim())
            .map(p => `<p>${escapeHTML(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');

        const media = photosHTML(post, index) || coverHTML(post);

        return `
            <article class="event-card${media ? '' : ' no-photo'}" data-category="${post.category}">
                ${media}
                <div class="event-body">
                    <div class="event-meta">
                        <span class="event-tag event-tag-${post.category}"><i class="fas ${cat.icon}"></i> ${cat.label}</span>
                        ${hostelLabels(post.hostel)}
                    </div>
                    <h3>${escapeHTML(post.title)}</h3>
                    <div class="event-date"><i class="far fa-calendar-alt"></i> ${escapeHTML(formatDate(post))}</div>
                    <div class="event-text">${paragraphs}</div>
                    <button type="button" class="event-more" hidden>Read more</button>
                    ${actionsHTML(post, index)}
                </div>
            </article>`;
    }

    // Long captions are cut to a few lines with a "Read more" button.
    function setupReadMore(list) {
        list.querySelectorAll('.event-text').forEach(text => {
            text.classList.add('clamped');
            const more = text.nextElementSibling;
            if (text.scrollHeight > text.clientHeight + 2) {
                more.hidden = false;
            } else {
                text.classList.remove('clamped');
            }
        });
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
        list.classList.toggle('is-slider', active.category === 'all');
        list.scrollLeft = 0;
        updateSliderButtons();
        empty.hidden = shown.length > 0;
        empty.querySelector('h3').textContent = posts.length ? 'Nothing here yet' : 'Updates coming soon';
        if (document.getElementById('page-events').classList.contains('active')) setupReadMore(list);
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
            group.querySelectorAll('.events-filter').forEach(b => b.classList.toggle('active', b === btn));
            active[group.dataset.group] = btn.dataset.filter;
            render();
        });

        list.addEventListener('click', e => {
            // read more / less
            const more = e.target.closest('.event-more');
            if (more) {
                const text = more.previousElementSibling;
                const open = text.classList.toggle('clamped') === false;
                more.textContent = open ? 'Show less' : 'Read more';
                return;
            }
            // copy link
            const copy = e.target.closest('[data-copy]');
            if (copy) {
                const post = posts[Number(copy.dataset.copy)];
                copyLink(copy, post.facebook || post.instagram);
                return;
            }
            // click a photo to see the post's photos full size
            const el = e.target.closest('[data-event]');
            if (!el || !app.openPhotos) return;
            const post = posts[Number(el.dataset.event)];
            app.openPhotos(post.photos.map(src => ({ src, alt: post.title })), Number(el.dataset.photo));
        });

        // "Read more" and the slider arrows need the page to be visible to measure.
        document.addEventListener('padma:pagechange', e => {
            if (e.detail.page === 'events') setTimeout(() => { setupReadMore(list); updateSliderButtons(); }, 50);
        });

        document.getElementById('eventsPrev').addEventListener('click', () => slide(-1));
        document.getElementById('eventsNext').addEventListener('click', () => slide(1));
        list.addEventListener('scroll', updateSliderButtons, { passive: true });
        window.addEventListener('resize', updateSliderButtons);

        render();
    }

    app.initEvents = initEvents;
})(window.PadmaHostel);
