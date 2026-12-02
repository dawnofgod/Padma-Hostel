# Padma-Hostel
Website for hostel

## Page addresses

| Address | Page |
|---|---|
| https://padmahostel.com.np/ | Padma Hostel (both hostels) |
| https://padmahostel.com.np/boys-hostel/ | Padma Boys Hostel |
| https://padmahostel.com.np/girls-hostel/ | Padma Girls Hostel |
| https://padmahostel.com.np/events/ | Events & Updates |
| https://padmahostel.com.np/contact/ | Contact & booking |

Edit only `template.html` (it holds every page), then run `python3 tools/build_pages.py`. It writes index.html and the folders above, each with only its own page content plus its own Google title, description, share preview, business details and FAQ, and updates `sitemap.xml`.

Events posts live in `js/events-data.js` (instructions at the top of that file).
