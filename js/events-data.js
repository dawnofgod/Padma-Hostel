/* ============================================================
   Padma Hostel - EVENTS & UPDATES
   ------------------------------------------------------------
   HOW TO ADD A NEW UPDATE
   1. On GitHub open this file (js/events-data.js) and click the pencil ✏️ icon.
   2. Copy the example block below, paste it at the TOP of the list
      (just under "PadmaHostel.EVENTS = ["), and change the words.
   3. Click "Commit changes". The website updates in 1-2 minutes.

   FIELDS
   date      "YYYY-MM-DD" (English date, used for ordering - newest shows first)
   dateText  optional: what to show instead, e.g. "Kartik 15, 2083"
   category  "achievement" | "festival" | "news"
   hostel    "boys"  = Padma Boys Hostel
             "girls" = Padma Girls Hostel
             "both"  = Padma Hostel (shows under Boys and Girls)
   title     short heading
   text      the story, all on one line inside the quotes.
             To start a new paragraph type \n\n
   photos    list of photo links (0 or more). Upload photos to iili.io
             (or the images/ folder of this repo) and paste the direct link.
   facebook  optional: FULL address of the Facebook post, e.g.
             https://www.facebook.com/padmagirlshostel/posts/pfbid0...
             (open the post, then copy the address bar - short
             facebook.com/share/... links cannot be embedded).
             The post is shown on the site with its photos, plus
             "Like on Facebook" and share buttons.
   instagram optional: Instagram post link, e.g. https://www.instagram.com/p/XXXX/
             Adds a "Like on Instagram" button.

   EXAMPLE (copy everything between the curly brackets, including the comma):
    {
        date: "2026-11-01",
        dateText: "Kartik 15, 2083",
        category: "festival",
        hostel: "girls",
        title: "Tihar celebration with Deusi Bhailo",
        text: "Our girls celebrated Tihar together with Bhailo, rangoli and sel roti.\n\nThank you to everyone who joined!",
        photos: [
            "https://iili.io/XXXXXXX.jpg",
            "https://iili.io/YYYYYYY.jpg"
        ],
        facebook: "",
        instagram: ""
    },
   ============================================================ */
'use strict';

window.PadmaHostel = window.PadmaHostel || {};

PadmaHostel.EVENTS = [

    /* ---- add new updates here, newest at the top ---- */

    {
        date: "2025-08-17",
        category: "festival",
        hostel: "both",
        title: "Padma Hostel at DAV FEST 2025",
        text: "✨ Proud to be a part of DAV FEST 2025 🎉 organized by DAV College, Bhanimandal, Lalitpur!\n\nPadma Boys Hostel and Padma Girls Hostel came together, celebrating energy, creativity, and unity with the DAV family 🙌💫.\n\nCherishing the unforgettable memories and moments! ❤️",
        photos: [],
        facebook: "https://www.facebook.com/padmagirlshostel/posts/pfbid02FZrWjEHQ8zJVtsNMit8hhrTUAS9KJZYz9GvsCH2sm2e4zwdBN5TgdKxVuNFPYxg2l",
        instagram: ""
    },

];
