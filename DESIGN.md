# Todo List Web App — Design Document

## Overview
A simple, fast, single-page todo list app that works entirely in the browser with no backend.

## Tech Stack
- **HTML5** — semantic markup
- **Vanilla CSS3** — no build step, no frameworks
- **Vanilla JavaScript (ES6+)** — no React, no bundler; keeps it lightweight and dependency-free

Rationale: For a personal todo app with only CRUD operations, a framework adds build complexity and bundle size without meaningful DX gains. Vanilla JS + CSS is sufficient, instantly loadable, and easy to extend later if needed.

## Features
| Feature | Description |
|---------|-------------|
| Add todo | Input field + button to create a new todo |
| Complete todo | Checkbox to mark done/undone; completed items get strikethrough |
| Delete todo | Per-item delete button (×) |
| Filter | All / Active / Completed tabs |
| Persist | `localStorage` auto-save on every change |
| Counter | Shows count of remaining active todos |
| Clear completed | One-click removal of all done items |

## File Structure
```
/
├── index.html      # App shell, layout, script/link tags
├── css/
│   └── style.css   # All styling: layout, todo items, filters, responsive
├── js/
│   └── app.js      # State management, DOM rendering, event handlers, localStorage I/O
└── DESIGN.md       # This document
```

## Data Model
```javascript
// localStorage key: "todos"
[
  { id: 1716540000001, text: "Buy milk", completed: false },
  { id: 1716540000002, text: "Walk dog", completed: true }
]
```
- `id`: `Date.now()` timestamp — simple, collision-safe for single-user usage
- `text`: user-entered string (trimmed, non-empty)
- `completed`: boolean

## State Management (in app.js)
1. Load `todos` array from `localStorage` on init (or default to `[]`).
2. Keep a single in-memory `todos` array + current `filter` string (`"all" | "active" | "completed"`).
3. Every mutating action (add / toggle / delete / clear-completed) updates the in-memory array, re-renders the list, and writes back to `localStorage`.
4. Render function reads `todos` + `filter` and builds DOM; no virtual DOM, direct `innerHTML` or `DocumentFragment` replacement is fine for < 1,000 items.

## UI Layout (index.html)
```
+----------------------------------+
|           My Todos               |
|  [____________________] [Add]    |
|                                  |
|  [ ] Buy milk              [×]   |
|  [✓] Walk dog (strikethru) [×]   |
|                                  |
|  1 item left    All Active Done  |
|                 [Clear completed]|
+----------------------------------+
```

## Responsive Notes
- Max-width container (e.g. 480px) centered on desktop
- Full-width padding on mobile
- Touch-friendly checkboxes and delete buttons (min 44px tap target)

## Future Extensions (out of scope for v1)
- Due dates / priorities
- Drag-and-drop reordering
- Categories / projects
- Export / import JSON backup
- Dark mode toggle
