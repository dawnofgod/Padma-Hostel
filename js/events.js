/* ============================================================
   Padma Hostel - Events & Updates page
   Reads the posts from js/events-data.js and shows them as cards.
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    const CATEGORIES = {
        achievement: { label: 'Achievement', icon: 'fa-trophy' },
        festival:    { label: 'Festival & Celebration', icon: 'fa-star' },
        news:        { label: 'News', icon: 'fa-bullhorn' }
    };
    const HOSTELS = { boys: 'Padma Boys Hostel', girls: 'Padma Girls Hostel', both: 'Padma Hostel' };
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

    function formatDate(post) {
        if (post.dateText) return post.dateText;
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(post.date || '');
        if (!m) return '';
        return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
    }

    function buildCard(post, index) {
        const cat = CATEGORIES[post.category] || CATEGORIES.news;
        const photos = post.photos;
        let photoHTML = '';
        if (photos.length) {
            photoHTML =
                `<div class="event-photo" data-event="${index}" data-photo="0">` +
                    `<img src="${escapeHTML(photos[0])}" alt="${escapeHTML(post.title)}" loading="lazy">` +
                    (photos.length > 1 ? `<span class="event-photo-count"><i class="far fa-images"></i> ${photos.length}</span>` : '') +
                `</div>`;
            if (photos.length > 1) {
                photoHTML += '<div class="event-thumbs">' + photos.slice(1, 5).map((src, i) =>
                    `<div class="event-thumb" data-event="${index}" data-photo="${i + 1}">` +
                        `<img src="${escapeHTML(src)}" alt="${escapeHTML(post.title)}" loading="lazy">` +
                    `</div>`).join('') + '</div>';
            }
        }
        const paragraphs = String(post.text || '').split(/\n\s*\n/)
            .map(p => `<p>${escapeHTML(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');

        return `
            <article class="event-card${photos.length ? '' : ' no-photo'}" data-category="${escapeHTML(post.category)}">
                ${photoHTML}
                <div class="event-body">
                    <div class="event-meta">
                        <span class="event-tag event-tag-${escapeHTML(post.category)}"><i class="fas ${cat.icon}"></i> ${cat.label}</span>
                        <span class="event-hostel">${escapeHTML(HOSTELS[post.hostel] || '')}</span>
                    </div>
                    <h3>${escapeHTML(post.title)}</h3>
                    <div class="event-date"><i class="far fa-calendar-alt"></i> ${escapeHTML(formatDate(post))}</div>
                    <div class="event-text">${paragraphs}</div>
                </div>
            </article>`;
    }

    function render() {
        const list = document.getElementById('eventsList');
        const empty = document.getElementById('eventsEmpty');
        const shown = posts
            .map((p, i) => ({ p, i }))
            // "both" posts show under Boys and under Girls
            .filter(x => active.hostel === 'all' || x.p.hostel === active.hostel || x.p.hostel === 'both')
            .filter(x => active.category === 'all' || x.p.category === active.category);
        list.innerHTML = shown.map(x => buildCard(x.p, x.i)).join('');
        empty.hidden = shown.length > 0;
        if (!shown.length && posts.length) {
            empty.querySelector('h3').textContent = 'Nothing here yet';
        } else {
            empty.querySelector('h3').textContent = 'Updates coming soon';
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
                photos: (Array.isArray(p.photos) ? p.photos : []).map(safePhoto).filter(Boolean)
            }))
            .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

        // Hide the filter buttons until there are posts to filter.
        const filters = document.getElementById('eventsFilters');
        filters.hidden = posts.length === 0;

        filters.addEventListener('click', e => {
            const btn = e.target.closest('.events-filter');
            if (!btn) return;
            const group = btn.closest('.events-filter-group');
            group.querySelectorAll('.events-filter').forEach(b => b.classList.toggle('active', b === btn));
            active[group.dataset.group] = btn.dataset.filter;
            render();
        });

        // Click a photo to see the post's photos full size.
        list.addEventListener('click', e => {
            const el = e.target.closest('[data-event]');
            if (!el || !app.openPhotos) return;
            const post = posts[Number(el.dataset.event)];
            app.openPhotos(post.photos.map(src => ({ src, alt: post.title })), Number(el.dataset.photo));
        });

        render();
    }

    app.initEvents = initEvents;
})(window.PadmaHostel);
