/* ============================================================
   Padma Hostel - floating WhatsApp chat button
   A green button in the corner of every page. Tapping it opens a
   small chat box with ready-made messages; each opens WhatsApp
   with that message already typed.
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    const NUMBER = '9779851236346';

    function hostelName() {
        const active = document.querySelector('.page.active');
        const id = active ? active.id : '';
        if (id === 'page-boys') return 'Padma Boys Hostel';
        if (id === 'page-girls') return 'Padma Girls Hostel';
        return 'Padma Hostel';
    }

    function messages() {
        const h = hostelName();
        return [
            { icon: 'fa-walking', label: 'I want to visit the hostel', text: `Namaste! I would like to visit ${h}. When can I come?` },
            { icon: 'fa-bed', label: 'Rooms & fees', text: `Namaste! I want to know about rooms and fees at ${h}.` },
            { icon: 'fa-file-alt', label: 'Admission process', text: `Namaste! What do I need for admission at ${h}?` },
            { icon: 'fa-comment-dots', label: 'Something else', text: 'Namaste! ' },
        ];
    }

    function waLink(text) {
        return `https://wa.me/${NUMBER}?text=${encodeURIComponent(text)}`;
    }

    function initWhatsApp() {
        const root = document.createElement('div');
        root.className = 'wa-widget';
        root.innerHTML =
            '<div class="wa-box" id="waBox" role="dialog" aria-label="Chat with Padma Hostel on WhatsApp" hidden>' +
                '<div class="wa-head">' +
                    '<span class="wa-avatar"><i class="fab fa-whatsapp"></i></span>' +
                    '<span><strong>Padma Hostel</strong><small>Usually replies quickly</small></span>' +
                    '<button type="button" class="wa-x" aria-label="Close"><i class="fas fa-times"></i></button>' +
                '</div>' +
                '<div class="wa-body">' +
                    '<p class="wa-bubble">Namaste! 🙏 How can we help you? Choose a message and it will open in WhatsApp.</p>' +
                    '<div class="wa-options"></div>' +
                '</div>' +
            '</div>' +
            '<button type="button" class="wa-fab" aria-label="Chat on WhatsApp" aria-expanded="false" aria-controls="waBox">' +
                '<i class="fab fa-whatsapp"></i><span class="wa-fab-label">Chat with us</span>' +
            '</button>';
        document.body.appendChild(root);

        const box = root.querySelector('.wa-box');
        const fab = root.querySelector('.wa-fab');
        const opts = root.querySelector('.wa-options');

        function fill() {
            opts.innerHTML = '';
            messages().forEach(m => {
                const a = document.createElement('a');
                a.className = 'wa-opt';
                a.href = waLink(m.text);
                a.target = '_blank';
                a.rel = 'noopener noreferrer';
                a.innerHTML = `<i class="fas ${m.icon}"></i><span></span>`;
                a.querySelector('span').textContent = m.label;
                opts.appendChild(a);
            });
        }
        function open() {
            fill();                      // messages name the hostel of the page you're on
            box.hidden = false;
            requestAnimationFrame(() => box.classList.add('open'));
            fab.setAttribute('aria-expanded', 'true');
        }
        function close() {
            box.classList.remove('open');
            fab.setAttribute('aria-expanded', 'false');
            setTimeout(() => { if (!box.classList.contains('open')) box.hidden = true; }, 200);
        }

        fab.addEventListener('click', () => (box.classList.contains('open') ? close() : open()));
        root.querySelector('.wa-x').addEventListener('click', close);
        opts.addEventListener('click', e => { if (e.target.closest('.wa-opt')) close(); });
        document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('open')) close(); });
        document.addEventListener('click', e => { if (box.classList.contains('open') && !root.contains(e.target)) close(); });
    }

    app.initWhatsApp = initWhatsApp;
})(window.PadmaHostel);
