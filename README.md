# KhetiSathi

Farming information website for Nepali farmers — by Team Avenger.

## How to open
Double-click `index.html`, or use VS Code's Live Server. All paths are relative,
so it also works on GitHub Pages without changes.

## Folder structure
```
Khetisathi/
├── index.html        Home page (carousel, search, highlights)
├── about.html        Introduction
├── problem.html      Problems & challenges
├── contact.html      Team & contacts
├── crops/            Crops page (34-crop directory + crop detail view)
│   ├── crops.html    (crops/crops.html?id=rice opens a crop, ?q=wheat searches)
│   ├── css/          crops.css, crops-overrides.css
│   └── js/           crops.js (data + logic), tailwind-config.js
├── crops.html        Small redirect to crops/crops.html (keeps old links working)
├── calendar/         Farming calendar page
│   ├── calendar.html
│   ├── css/          calendar.css
│   └── js/           calendar.js (regions, months, crops + their Nepali text)
├── calendar.html     Small redirect to calendar/calendar.html (keeps old links working)
├── fertilizer.html   Fertilizer & soil guide
├── css/style.css     Shared site styles
├── js/carousel.js    Home page carousel
├── js/i18n.js        English/Nepali switch (button in the header)
├── js/i18n-ne.js     The translations: "English text": "नेपाली"
├── images/           Photos used on the pages
│   └── crops/        Crop illustrations (SVG)
├── video/            Carousel video
└── _unused/          Old files not linked from any page (safe to delete)
```

## English / नेपाली
The button at the right of the header switches the whole site between English and Nepali,
and the choice is remembered on every page. To translate new text, add a line to
`js/i18n-ne.js` with the English exactly as it appears on the page, then the Nepali.

## Page backgrounds
Crops, Calendar and Fertilizer use a soft photo background plus a faint KhetiSathi logo watermark.
Set it per page on the `<body>` tag:
`<body class="has-bg" style="--bg-photo:url('../images/farm1.jpeg')">`
(the path is relative to `css/style.css`). The styles are at the bottom of `css/style.css`.
Crop pictures live in `images/crops/` (rice, wheat, maize and potato were redrawn).

## Chat assistant (English / नेपाली)

The site keeps its original weather, fertilizer calculator, calendar planning, and offline app features, and adds a chat assistant. For AI chat, install Node.js 18 or newer, copy `.env.example` to `.env`, add a Gemini API key (or an Anthropic API key), run `node server.js` from this folder, and open `http://localhost:3000`. The `.env` file is ignored and is not included in this ZIP. Do not upload it. The widget shows labeled demo answers when the local AI service is unavailable. Static hosting such as GitHub Pages can serve the site but cannot run this chat API.