/* ============================================================
   Padma Hostel - welcome popup (e.g. "Admission Open")
   ------------------------------------------------------------
   Change the picture or link here. To switch the popup off,
   set enabled: false.

   enabled     true / false
   image       square picture (about 500 x 500 px works well),
               e.g. "images/events/admission-open-2026.jpg"
   alt         short description of the picture
   link        where the picture and button go:
                 "/contact/"       booking page
                 "/girls-hostel/"  Girls Hostel page
                 "/boys-hostel/"   Boys Hostel page
                 or a full https:// link (e.g. a Facebook post)
   buttonText  text on the button
   delaySeconds    wait this long after the page opens
   hideForHours    after a visitor closes it, don't show again for this long
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

PadmaHostel.POPUP = {
    enabled: true,
    image: 'images/events/admission-open-2026.jpg',
    alt: 'Admission open at Padma Hostel - boys and girls hostels in Lalitpur',
    link: '/contact/',
    buttonText: 'Book Your Room',
    delaySeconds: 1.5,
    hideForHours: 24
};
