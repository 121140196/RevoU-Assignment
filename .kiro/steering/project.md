---
inclusion: always
---

# Life Dashboard — Project Steering

## Project Overview
A single-page To-Do List Life Dashboard built as a static web app / browser homepage.
No backend, no frameworks, no build tools required.

## Tech Stack
- **HTML** — structure (`index.html` at root)
- **CSS** — styling (`css/style.css`, one file only)
- **Vanilla JavaScript** — all logic (`js/app.js`, one file only)
- **LocalStorage** — all data persistence (no server, no database)

## Folder Structure
```
RevoU-Assignment/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── .kiro/
    └── steering/
        └── project.md
```

## Coding Conventions
- Use `'use strict'` at the top of `app.js`
- No external libraries or CDN imports
- All DOM queries via `document.getElementById` (aliased as `$`)
- LocalStorage access centralised through the `store` helper object
- Escape user-generated HTML with `escapeHtml()` before rendering
- Keep CSS variables (design tokens) in `:root` and `[data-theme="dark"]`

## Features Implemented
- Live clock (12-hour) and date display
- Time-based greeting (morning / afternoon / evening / night)
- Custom user name saved to LocalStorage                 [Challenge: Custom name]
- Light / Dark mode toggle, persisted to LocalStorage    [Challenge: Light/Dark mode]
- Focus / Pomodoro timer with configurable duration      [Challenge: Change Pomodoro time]
- To-Do list: add, edit (modal), complete, delete
- Duplicate task prevention                              [Challenge: Prevent duplicates]
- Task sorting (A→Z, Z→A, Active first, Done first)     [Challenge: Sort tasks]
- Quick Links with favicon, add/delete, saved to LocalStorage

## Browser Compatibility
Target: Chrome, Firefox, Edge, Safari (modern versions only).
No polyfills needed — all APIs used (LocalStorage, CSS custom properties,
template literals, arrow functions) are universally supported.

## Deployment
Hosted via GitHub Pages from the `main` branch root.
Live URL: https://121140196.github.io/RevoU-Assignment
