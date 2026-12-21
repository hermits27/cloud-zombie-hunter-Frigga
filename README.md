# Cloud Zombie Hunter

A MERN app that finds forgotten cloud resources, explains why they look unused, and shows the money they waste.

Teams create servers, disks and databases for demos and old projects, then forget them. The bill keeps coming. This app shows these "zombies" and helps the team decide: **keep** each one with a reason, or **bury** it and track the savings.

![Dashboard](docs/screenshots/dashboard.png)

**Live demo:** _add link after deployment_

## Features

- **Zombie detection** with clear rules, and a plain reason for every result. There is no AI inside the app.
- **Live burn meter** showing the money wasted since the page opened.
- **CSV upload** that saves good rows and explains each bad row with its row number.
- **Keep, Bury and Resurrect.** Keep needs a reason and lasts 30 days, then the resource is checked again.
- **Graveyard** with the savings from each buried resource.
- **Add, edit, delete, search and filter** resources.
- Works on phones and with a keyboard.

| Resources | Graveyard | CSV upload |
|---|---|---|
| ![Resources](docs/screenshots/resources.png) | ![Graveyard](docs/screenshots/graveyard.png) | ![CSV upload](docs/screenshots/csv-import.png) |

### When is something a zombie?

| Rule | Condition |
|---|---|
| Unused | Last used 14 or more days ago |
| Idle CPU | A server or database with average CPU under 5% |
| Unattached | A disk or IP address not attached to a server |

One match is enough. Unknown values never count as proof. A missing owner is only a warning.

## Technologies

- **Frontend:** React, Vite, React Router, plain CSS
- **Backend:** Node.js, Express, Mongoose, Zod, Multer, csv-parse
- **Database:** MongoDB
- **Testing:** Vitest, Supertest, mongodb-memory-server, React Testing Library

## Architecture

```
React app  --HTTP/JSON-->  Express API  --Mongoose-->  MongoDB

Inside the API:
routes -> controllers -> services -> model
                            |
                            +-- zombieRules.js and money.js (pure functions)
```

- **Routes** connect addresses to controllers.
- **Controllers** validate the request and send the response.
- **Services** hold the logic.
- **The zombie result is calculated on every read, not saved.** A resource can become a zombie just because time passes, so a saved result would go out of date.
- **All errors use one format**, and unexpected errors never show internal details.

More detail: [problem statement](docs/01-problem-statement.md) and [design with the full API list](docs/02-design.md).

## Setup

You need Node.js 20.19 or newer, and MongoDB (installed locally, or a free MongoDB Atlas database).

```bash
git clone <your-repository-url>
cd cloud-zombie-hunter
npm run install:all
```

Copy `server/.env.example` to `server/.env`, then set `MONGODB_URI`:

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/cloud-zombie-hunter
CLIENT_ORIGIN=http://localhost:5173
```

## Run

```bash
npm run dev
```

Open http://localhost:5173 and click **Try it with sample data**.

On Windows, you can double-click `start.bat` instead. It creates `server/.env`, starts MongoDB if it is installed, installs the packages and opens the app.

## Test

```bash
npm test
npm run lint
```

There are 46 automated tests: 40 for the backend and 6 for the frontend. The backend tests use a temporary MongoDB, so your own data is not touched. The first run downloads it and can take a few minutes.

They cover the exact limits of each rule, money calculations, validation, status changes, CSV errors, and the main screens.

## Deployment

| Part | Service | Settings |
|---|---|---|
| Database | MongoDB Atlas | Copy the connection string |
| API | Render | Root `server`, build `npm install`, start `npm start`. Set `MONGODB_URI` and `CLIENT_ORIGIN` (the Vercel address, without a slash at the end) |
| Website | Vercel | Root `client`. Set `VITE_API_URL` (the Render address, without a slash at the end) |

## AI development experience

### Code0

<!-- Fill this in from docs/03-code0-log.md before submitting. Describe only work that was really done in Code0. -->

_Pending: 3-5 real activities, with what Code0 did, what I checked, and the result._

### Claude

Claude was used to help plan the app and write the first version of the code, tests and documentation.

## Known limitations

- Resource data is entered by the user. The app does not connect to a real cloud account.
- Burying only updates the list. It never deletes a real resource.
- There is no login, so anyone with the live link can change the demo data.
- Costs are estimates in rupees, using a 30-day month.
- Deleting a buried record also removes its savings from the total.
- Free hosting can be slow on the first request.
