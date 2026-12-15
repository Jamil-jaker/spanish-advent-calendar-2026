# Spanish Advent Calendar 2026

An interactive digital Advent calendar featuring 25 traditional Spanish winter and Christmas proverbs (*refranes*).

## Live Demo
You can test the live web application here: [https://jamil-jaker.github.io/spanish-advent-calendar-2026/](https://jamil-jaker.github.io/spanish-advent-calendar-2026/)

## Features
- **25 Interactive Doors:** Smooth 3D CSS opening animations.
- **Persistent Progress:** Tracks opened windows automatically using `localStorage`.
- **Review Mode & Reset:** Allows re-reading previously opened proverbs or resetting the calendar.
- **Procedural Audio & Snow:** Built-in falling snow `<canvas>` animation and synthesized background melody using the Web Audio API.
- **Decoupled Data:** Proverbs and meanings loaded asynchronously from an external `data.json` file.

## Built With
- HTML5
- CSS3 (Grid, Flexbox, 3D Transforms)
- Vanilla JavaScript (ES6+, Fetch API, Web Audio API, Canvas)

## Project Structure
- `index.html` — Main page structure and modal layout.
- `style.css` — Visual styling, responsive grid, and 3D door animations.
- `app.js` — Application logic, state persistence, snow canvas, and Web Audio synthesizer.
- `data.json` — Dataset containing the 25 Spanish proverbs, icons, and meanings.
