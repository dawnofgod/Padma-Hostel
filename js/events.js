/* ============================================================
   Padma Hostel - Events & Updates page
   Reads the posts from js/events-data.js and shows them as cards.
   Posts with a Facebook link show the real Facebook post (photos,
   caption, like count) plus "Like on Facebook / Instagram" and
   share buttons.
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
    const FB_SDK = 'https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v21.0';
    const FB_WAIT_MS = 8000;   // if Facebook hasn't shown the post by then, show our own text

    let posts = [];
    const active = { hostel: 'all', category: 'all' };
    let fbState = 'idle';      // idle | loading | ready | failed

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

    function actionsHTML(post, index) {
        if (!post.facebook && !post.instagram) return '';
        const likes =
            (post.facebook ? `<a class="event-btn event-btn-fb" href="${escapeHTML(post.facebook)}" target="_blank" rel="noopener noreferrer"><i class="fab fa-facebook"></i> Like on Facebook</a>` : '') +
            (post.instagram ? `<a class="event-btn event-btn-ig" href="${escapeHTML(post.instagram)}" target="_blank" rel="noopener noreferrer"><i class="fab fa-instagram"></i> Like on Instagram</a>` : '');
        const shareUrl = post.facebook || post.instagram;
        const share =
            `<div class="event-share"><span>Share:</span>` +
                `<a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook" title="Share on Facebook"><i class="fab fa-facebook-f"></i></a>` +
                `<a href="https://wa.me/?text=${encodeURIComponent(post.title + ' - ' + shareUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" title="Share on WhatsApp"><i class="fab fa-whatsapp"></i></a>` +
                `<button type="button" data-copy="${index}" aria-label="Copy link" title="Copy link"><i class="fas fa-link"></i></button>` +
            `</div>`;
        return `<div class="event-actions"><div class="event-likes">${likes}</div>${share}</div>`;
    }

    function buildCard(post, index) {
        const cat = CATEGORIES[post.category];
        const paragraphs = String(post.text || '').split(/\n\s*\n/)
            .filter(p => p.trim())
            .map(p => `<p>${escapeHTML(p.trim()).replace(/\n/g, '<br>')}</p>`).join('');

        // With a Facebook post, Facebook shows the caption and photos; our own
        // text stays hidden unless the Facebook post can't be loaded.
        const fbEmbed = post.facebook
            ? `<div class="event-fb"><div class="fb-post" data-href="${escapeHTML(post.facebook)}" data-show-text="true"></div></div>`
            : '';
        const media = post.facebook ? '' : photosHTML(post, index);

        return `
            <article class="event-card${media || fbEmbed ? '' : ' no-photo'}" data-category="${post.category}">
                ${media}
                <div class="event-body">
                    <div class="event-meta">
                        <span class="event-tag event-tag-${post.category}"><i class="fas ${cat.icon}"></i> ${cat.label}</span>
                        <span class="event-hostel">${escapeHTML(HOSTELS[post.hostel])}</span>
                    </div>
                    <h3>${escapeHTML(post.title)}</h3>
                    <div class="event-date"><i class="far fa-calendar-alt"></i> ${escapeHTML(formatDate(post))}</div>
                    ${fbEmbed}
                    <div class="event-text"${post.facebook ? ' hidden' : ''}>${paragraphs}</div>
                    ${actionsHTML(post, index)}
                </div>
            </article>`;
    }

    /* ---------- Facebook embedded posts ---------- */

    function eventsPageVisible() {
        const page = document.getElementById('page-events');
        return page && page.classList.contains('active');
    }

    function sizeFacebookPosts(list) {
        list.querySelectorAll('.fb-post').forEach(el => {
            // Facebook allows 350-750px wide posts
            const w = Math.round(el.parentElement.clientWidth);
            el.setAttribute('data-width', String(Math.max(350, Math.min(750, w || 350))));
        });
    }

    function showFallbackText(list) {
        list.querySelectorAll('.event-fb').forEach(box => {
            if (box.querySelector('iframe')) return;      // Facebook post is there
            box.hidden = true;
            const text = box.parentElement.querySelector('.event-text');
            if (text) text.hidden = false;
        });
    }

    function renderFacebookPosts() {
        const list = document.getElementById('eventsList');
        if (!list || !list.querySelector('.fb-post') || !eventsPageVisible()) return;
        sizeFacebookPosts(list);

        if (fbState === 'ready' && window.FB && window.FB.XFBML) {
            window.FB.XFBML.parse(list);
        } else if (fbState === 'idle') {
            fbState = 'loading';
            const script = document.createElement('script');
            script.src = FB_SDK;
            script.async = true;
            script.defer = true;
            script.crossOrigin = 'anonymous';
            script.onload = () => { fbState = 'ready'; };
            script.onerror = () => { fbState = 'failed'; showFallbackText(list); };
            if (!document.getElementById('fb-root')) {
                const root = document.createElement('div');
                root.id = 'fb-root';
                document.body.prepend(root);
            }
            document.body.appendChild(script);
        } else if (fbState === 'failed') {
            showFallbackText(list);
            return;
        }
        setTimeout(() => showFallbackText(list), FB_WAIT_MS);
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
        empty.hidden = shown.length > 0;
        empty.querySelector('h3').textContent = posts.length ? 'Nothing here yet' : 'Updates coming soon';
        renderFacebookPosts();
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
                instagram: safeLink(p.instagram, 'instagram.com')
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

        // Facebook posts need the page to be visible to get their size.
        document.addEventListener('padma:pagechange', e => {
            if (e.detail.page === 'events') setTimeout(renderFacebookPosts, 50);
        });

        render();
    }

    app.initEvents = initEvents;
})(window.PadmaHostel);
