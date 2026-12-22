# Cloud Zombie Hunter

**Find the cloud servers everyone forgot, and see what they cost you.**

[Open the live app](https://cloud-zombie-hunter-frigga.vercel.app) | [Watch the 78-second demo (Hinglish)](https://cloud-zombie-hunter-frigga.vercel.app/demo.mp4)

![A forgotten server is buried and the monthly waste goes down](docs/screenshots/bury.gif)

*The API runs on a free server that sleeps when nobody is using it. The first visit can take up to a minute.*

## The problem

Someone starts a server for a demo. The demo ends and everyone moves on, but nobody switches the server off. The bill keeps coming every month.

Later, somebody sees it on the bill. They don't know who owns it or whether it is safe to remove, so they leave it alone. One forgotten server is easy to miss. Ten of them are real money.

I call these forgotten servers, disks and databases **cloud zombies**: dead, but still eating.

## What the app does

You add your cloud resources, one by one or as a CSV file. The app then shows:

- **which ones look dead**, with the reason in plain words, such as "Not used for 45 days"
- **what they cost**, with a counter that shows money being wasted while you watch
- **what to do next**: bury it or keep it

Every zombie stands in a graveyard. The taller it is, the more it costs.

| If you choose | What happens |
|---|---|
| **Bury** | It moves to the Graveyard, and the app starts counting what you save. |
| **Keep** | You write why you need it. The app leaves it alone for 30 days, then checks it again. |
| **Resurrect** | You changed your mind. It goes back to the active list. |

Burying only updates your list. The app never touches your real cloud account.

### How it decides

A resource is a zombie if **any one** of these is true:

1. It was last used 14 or more days ago.
2. It is a server or database, and its average CPU use is under 5%.
3. It is a disk or IP address that is not attached to anything.

There is no AI in this decision, only these rules. If a value is unknown, the app does not guess. A backup server can look idle and still be important, so a person always makes the final choice.

### Screenshots

| Dashboard | Resources |
|---|---|
| ![Dashboard with zombies and their cost](docs/screenshots/dashboard.png) | ![List of resources with search and filters](docs/screenshots/resources.png) |
| **Graveyard** | **CSV upload** |
| ![Buried resources and the money saved](docs/screenshots/graveyard.png) | ![CSV upload that explains a wrong row](docs/screenshots/csv-import.png) |

You can also add, edit, delete, search and filter resources. If a CSV has a wrong row, the good rows are saved and the app tells you what to fix. It works on a phone too.

## How it is built

| Part | Used for |
|---|---|
| **MongoDB** (Mongoose) | Storing the resources |
| **Express and Node.js** | The API, with input checks (Zod), CSV reading and a request limit |
| **React** (Vite) | The website, with plain CSS animations |
| **Vitest** | 52 automated tests: 46 for the API and 6 for the website |

```
React website  -->  Express API  -->  MongoDB
                        |
   routes -> controllers -> services -> model
                               |
                     zombie rules and money calculations
```

Two choices I would explain first:

- **The zombie result is never saved.** It is worked out each time you open the app, because a server can become a zombie just by sitting there another day.
- **The rules are separate from the database.** They are small functions, so exact limits like 13 and 14 days are easy to test.

More detail: [problem statement](docs/01-problem-statement.md) and [design, with every API address](docs/02-design.md).

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer, and MongoDB on your computer or a free MongoDB Atlas database.

```bash
git clone https://github.com/hermits27/cloud-zombie-hunter-Frigga.git
cd cloud-zombie-hunter-Frigga
npm run install:all
```

Copy `server/.env.example` to a new file called `server/.env`. It already works with a local MongoDB. For Atlas, change `MONGODB_URI`. Then start the app:

```bash
npm run dev
```

Open http://localhost:5173 and click **Try it with sample data**.

To run the tests and the code check:

```bash
npm test
npm run lint
```

The first test run downloads a temporary MongoDB, so it can take a few minutes. Your own data is not touched.

## How I used Code0

I used the Code0 extension in VS Code for three tasks, with GPT-6-Luna through Codex.

| Task | How it helped | What was checked | Result |
|---|---|---|---|
| **1. Finding bugs** (Bug Hunter) | It pointed at duplicate rows in the CSV upload as a possible bug. | Its exact steps were run against the real API. The duplicate was handled correctly. | No bug there. Checking it led to a different, real one: a broken web address gave a server error. That is fixed. |
| **2. Writing tests** (Test Writer) | It suggested three useful cases: exactly 500 rows, a file with a hidden first character, and repeated rows. | The tests failed because each row had an extra comma. | The rows were corrected. I ran all the tests myself and they passed. |
| **3. Security review** (Security Reviewer) | It found that there is no login and no limit on requests. | I opened the API in a private window and could see the data. 200 requests at once were all accepted. | Each visitor now gets 100 requests a minute. No login is an accepted limit of this demo. |

**What I learned:** Code0 was quick at showing where to look, but its answers still had to be tested. One was wrong and one was incomplete.

The model's usage limit ran out after these tasks, so the fixes were made with Claude. The [activity log](docs/03-code0-log.md) says who did what, and [Code0's full answers](docs/05-code0-answers.md) are saved too.

**Other AI help:** I used Claude to plan the app and to write much of the code, tests, documents and the demo video. The voice in the video is from ElevenLabs.

## Known limits

- The app only knows what you enter. It is not connected to a real cloud account, so wrong data gives wrong answers. The upload window explains where to find each value.
- There is no login. Anyone with the live link can change the demo data.
- Costs are estimates in rupees, using a 30-day month.
- If two people upload the same resources at the same moment, some rows can be saved even though an error is shown.
- If an upload is cut off halfway, the app shows a general error instead of explaining it.

**Next step:** a read-only AWS connection that fills in CPU use, cost and attached status by itself.

## About me

I'm **Sujal Jadhav**, a final-year B.E. student in Artificial Intelligence and Data Science at Terna Engineering College. I built this for the Software Developer Intern assessment at Frigga Cloud Labs.

[Portfolio](https://devsujal.me) | [GitHub](https://github.com/sujaljadhav14) | [LinkedIn](https://www.linkedin.com/in/sujal-jadhav-2b3b3b302/)
