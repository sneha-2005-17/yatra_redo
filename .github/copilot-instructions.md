# Copilot Instructions for Yatra Codebase

## Project Overview

- This is a Node.js Express web application for a personalized travel companion called "Yatra".
- The main entry point is `app.js`, which configures middleware, view engine, and custom routes.
- The server is started via `bin/www`, which sets the port (default: 5000, can be changed).
- Views are written in Jade templates and located in the `views/` directory. Destination-specific pages are in `views/destinations/`.
- Static assets (CSS, JS, images) are served from the `public/` directory.

## Key Architecture

- **Controllers:** Located in `app_server/controllers/`, handle business logic for locations, main, and others.
- **Routes:** Defined in `app_server/routes/` and directly in `app.js`. Custom routes for destinations are mapped to Jade views.
- **Models:** (If present) are in `app_server/models/`.
- **Views:** Jade templates in `views/`, with layout in `views/layout.jade`.
- **Server Startup:** Use `npm start` or `node ./bin/www`.

## Developer Workflow

- **Install dependencies:** `npm install`
- **Run server:** `npm start` (default port 5000)
- **Change port:** Edit `bin/www` (see `var port = normalizePort(...)`).
- **Debugging:** Check terminal output for errors, especially Jade syntax issues (indentation, block usage).
- **View updates:** Place new Jade files in the correct subfolder (`views/` or `views/destinations/`).

## Project-Specific Patterns

- **Jade CSS blocks:** Use `style.` for inline CSS in Jade templates, indent CSS lines under the block.
- **Route/View matching:** Route names and view filenames must match exactly (e.g., `/location-tajmahal` → `views/destinations/location-tajmahal.jade`).
- **No test suite detected:** No test or build scripts found; manual browser and terminal testing is standard.
- **No README or agent rules detected:** All conventions are inferred from code structure.

## External Dependencies

- Express, Jade, Morgan, Cookie-Parser, Debug, Http-Errors (see `package.json`).
- No database or API integration detected in the current structure.

## Example: Adding a New Destination

1. Create a new Jade file in `views/destinations/` (e.g., `location-newplace.jade`).
2. Add a route in `app.js`:
   ```js
   app.get("/location-newplace", (req, res) => {
     res.render("destinations/location-newplace", {
       title: "Destination: New Place",
     });
   });
   ```
3. Restart the server and visit the new route in the browser.

## Key Files & Directories

- `app.js` (main app logic)
- `bin/www` (server startup)
- `views/` (Jade templates)
- `public/` (static assets)
- `app_server/controllers/` (business logic)
- `app_server/routes/` (route definitions)

---

**Feedback:** If any section is unclear or missing details, please specify which workflows, patterns, or files need more documentation.
