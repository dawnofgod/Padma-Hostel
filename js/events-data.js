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
             "both"  = shows under Boys and Girls, labelled with both hostels
   title     short heading
   text      the story, all on one line inside the quotes.
             To start a new paragraph type \n\n
   thumb     optional: square picture for the box, e.g. "images/events/tihar.jpg"
             (a screenshot of the Facebook post works well).
             Clicking it opens the Facebook post / video.
   photos    list of photo links (0 or more). Upload photos to iili.io
             (or the images/ folder of this repo) and paste the direct link.
   facebook  optional: link to the Facebook post (any link works,
             including facebook.com/share/... links). Adds a
             "View on Facebook" link and share buttons.
   facebook  can also be a video/reel link (facebook.com/reel/...):
             the card then says "Watch on Facebook".
   video     optional: a second Facebook link to a video of the same
             event - adds a "Watch video" link.
   instagram optional: Instagram post link, e.g. https://www.instagram.com/p/XXXX/
             Adds a "View on Instagram" link.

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
        date: "2026-11-10",
        category: "festival",
        hostel: "both",
        title: "Welcoming Deusi Bhailo Teams to Padma Hostel",
        thumb: "images/events/other-hostels-deusi-bhailo.jpg",
        text: "Deusi Bhailo teams from other hostels visited Padma Hostel this Tihar. We welcomed them with music, dance and Tihar wishes. 🪔🎶",
        photos: [],
        facebook: "https://www.facebook.com/reel/3047468162300331",
        instagram: ""
    },

    {
        date: "2026-11-10",
        category: "festival",
        hostel: "both",
        title: "Tihar Lights at Padma Hostel",
        thumb: "images/events/tihar-2083.jpg",
        text: "Padma Hostel lit up with lights and colours for Tihar. Happy Tihar to all our residents and their families! 🪔✨",
        photos: [],
        facebook: "https://www.facebook.com/reel/1096060476600831",
        instagram: ""
    },

    {
        date: "2026-11-09",
        category: "festival",
        hostel: "both",
        title: "Padma Hostel's Deusi Bhailo Tour",
        thumb: "images/events/deusi-bhailo-other-hostels.jpg",
        text: "Padma Hostel's Deusi Bhailo team went out to play at other hostels this Tihar, singing, dancing and sharing Tihar blessings. 🪔🎤",
        photos: [],
        facebook: "https://www.facebook.com/padmagirlshostel/posts/pfbid02xkPW3n6GWTDHED1ActJoUQpogHobsWauXHsmD89MyErYwQTfzFAEZuRQ4QuEoKFJl",
        video: "https://www.facebook.com/reel/1154219947111529",
        instagram: ""
    },

    {
        date: "2026-10-22",
        category: "festival",
        hostel: "both",
        title: "Dashain 2083 Celebration",
        thumb: "images/events/dashain-2083.jpg",
        text: "Residents of Padma Boys and Girls Hostel celebrated Dashain 2083 together with a special program. Happy Dashain! 🌼",
        photos: [],
        facebook: "https://www.facebook.com/reel/1797557231289105",
        instagram: ""
    },

    {
        date: "2026-05-19",
        category: "news",
        hostel: "both",
        title: "Admissions Open: Boys & Girls Hostels",
        text: "Admissions are open at Padma Hostel, Lalitpur, for both boys and girls.\n\nPadma Boys Hostel: Manbhawan, Kumaripati. Padma Girls Hostel Phase 1: Pulchowk, Natole. Phase 2: Manbhawan, Kumaripati.\n\nCall 9851236346 or 9841303212 to book your room.",
        photos: ["images/events/admission-open-2026.jpg"],
        facebook: "https://www.facebook.com/padmagirlshostel/posts/pfbid0T9w9yfpcksbVYjTqip7jxyXuigq71prKGP2R6qUSu5Kxx8XGQnMa5evyuzpShuNZl",
        video: "https://www.facebook.com/reel/1018892120613786",
        instagram: ""
    },

    {
        date: "2025-08-27",
        category: "festival",
        hostel: "girls",
        title: "Teej 2082 at Padma Girls Hostel",
        thumb: "images/events/teej-2082.jpg",
        text: "Teej Celebration 2082 at Padma Girls Hostel, with songs, dance and a special Teej program. 💃❤️",
        photos: [],
        facebook: "https://www.facebook.com/reel/4227738000882014",
        instagram: ""
    },

    {
        date: "2025-08-17",
        category: "achievement",
        hostel: "girls",
        title: "Padma Hostel at DAV FEST 2025",
        thumb: "images/events/dav-fest-2025.jpg",
        text: "✨ Proud to be a part of DAV FEST 2025 🎉 organized by DAV College, Bhanimandal, Lalitpur!\n\nPadma Boys Hostel and Padma Girls Hostel came together, celebrating energy, creativity, and unity with the DAV family 🙌💫.\n\nCherishing the unforgettable memories and moments! ❤️",
        photos: [],
        facebook: "https://www.facebook.com/padmagirlshostel/posts/pfbid02FZrWjEHQ8zJVtsNMit8hhrTUAS9KJZYz9GvsCH2sm2e4zwdBN5TgdKxVuNFPYxg2l",
        instagram: ""
    },

];
