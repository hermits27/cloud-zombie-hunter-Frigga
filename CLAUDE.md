# Cloud Zombie Hunter

A small MERN app that finds forgotten cloud resources, explains why they look unused, and shows the money they waste. It is an internship assessment, so the developer must be able to explain every part.

## Read first

1. `HANDOFF.md` - current status, decisions and next steps (private, not in Git)
2. `docs/02-design.md` - what the app does; this is the source of truth
3. `docs/03-code0-log.md` - work reserved for Code0

Version 1 is built. If the code and design disagree, ask before changing either. Do not add features outside the design unless the developer asks.

## Commands

Run these from the project folder:

| Command | Purpose |
|---|---|
| `npm run install:all` | Install all packages |
| `npm run dev` | API on port 5000, website on http://localhost:5173 |
| `npm test` | All tests |
| `npm run lint` | Check the code for mistakes |
| `npm run build` | Build the website |

`start.bat` does the full setup on Windows. Settings are in `server/.env` (copy `server/.env.example`). Backend tests download a temporary MongoDB on the first run.

## Where things are

- `server/src/services/zombieRules.js` - decides what is a zombie
- `server/src/services/money.js` - all money calculations
- `server/src/services/resourceService.js` - create, edit, keep, bury, resurrect
- `server/src/services/csvImport.js` - CSV upload
- `server/src/validation/resourceSchemas.js` - input rules
- `server/src/middleware/errorHandler.js` - the one error format
- `client/src/api/client.js` - every API call
- `client/src/pages/` - Dashboard, Resources, Graveyard

## How to work

- Make one change at a time. Run the tests, then explain the change in simple English.
- For a bug: reproduce it, write a failing test, then fix it.
- Prefer simple code. Ask before adding a library.
- Ask before pushing to GitHub or deploying.
- Update `HANDOFF.md` when a step is finished.

## Code0

The assessment requires real use of the Code0 VS Code extension.

- The developer does the activities in `docs/03-code0-log.md` inside Code0. Remind them when it is time.
- Never write or invent a Code0 log entry, prompt, result or screenshot. Only tidy up what the developer supplies.
- Keep the README line that says Claude was used.

## Code rules

- JavaScript with ES modules, `async/await`, small functions
- Routes -> controllers -> services. No business logic in routes or controllers.
- Zombie rules are pure functions and receive `now` as an argument, so tests control the date.
- The zombie result is calculated on read, never saved.
- Validate all input on the server, even if the UI also checks it.
- Never send stack traces to the client.
- Never commit or print `.env`, keys or database addresses.

## Done means

Tests pass, lint passes, the change was tried in the browser, and the developer can explain it.
