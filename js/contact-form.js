/* ============================================================
   Padma Hostel - booking inquiry form (sends via WhatsApp)
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

(function (app) {
    // WhatsApp number (with Nepal country code 977, no leading zero)
    const WHATSAPP_NUMBER = '9779851236346';

    // Length limits stop someone pasting huge text into the WhatsApp link.
    const LIMITS = { name: 100, phone: 20, message: 1000 };

    function initContactForm() {
        const form = document.getElementById('whatsappForm');
        if (!form) return;

        document.getElementById('name').maxLength = LIMITS.name;
        document.getElementById('phone').maxLength = LIMITS.phone;
        document.getElementById('message').maxLength = LIMITS.message;

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            const name = document.getElementById('name').value.trim().slice(0, LIMITS.name);
            const phone = document.getElementById('phone').value.trim().slice(0, LIMITS.phone);
            const hostel = document.getElementById('hostel').value;
            const message = document.getElementById('message').value.trim().slice(0, LIMITS.message);

            if (!name || !phone || !hostel || !message) {
                alert('Please fill in all required fields.');
                return;
            }

            if (!/^[0-9+\-\s()]{7,20}$/.test(phone)) {
                alert('Please enter a valid phone number.');
                return;
            }

            const text =
                `*Booking Inquiry — Padma Hostel*%0A%0A` +
                `*Name:* ${encodeURIComponent(name)}%0A` +
                `*Phone:* ${encodeURIComponent(phone)}%0A` +
                `*Hostel Preference:* ${encodeURIComponent(hostel)}%0A%0A` +
                `*Message:*%0A${encodeURIComponent(message)}`;

            const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
            // noopener: the WhatsApp tab cannot control this page
            window.open(whatsappURL, '_blank', 'noopener,noreferrer');
        });
    }

    app.initContactForm = initContactForm;
})(window.PadmaHostel);
