# Design

Status: version 1 built

## Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **Cloud Zombie Hunter** | Uses imported data, not a live cloud account | **Chosen:** real cloud-cost problem with real logic to test |
| Should I Deploy? (deploy risk score) | Fun, but less technical depth | Not chosen |
| Incident Replay (outage timeline) | Useful, but mostly plain CRUD | Not chosen |

## Architecture

```
React (Vite)  --HTTP/JSON-->  Express API  --Mongoose-->  MongoDB
                                  |
                                  +-- zombieRules.js (pure functions, no database)
```

The zombie result is **calculated when data is read, not stored**. A resource can become a zombie just because time passes, so a stored result would go out of date.

## Data: `Resource`

| Field | Type | Rules |
|---|---|---|
| name | string | required, 1-100 characters |
| provider | string | `aws`, `azure`, `gcp`, `other` |
| type | string | `server`, `disk`, `database`, `load_balancer`, `ip_address` |
| owner | string | optional |
| monthlyCostInr | number | required, 0 or more |
| avgCpuPercent | number or null | 0-100, only for `server` and `database` |
| lastUsedAt | date or null | cannot be in the future; null means "unknown" |
| attached | boolean | default true, only matters for `disk` and `ip_address` |
| status | string | `active`, `kept`, `buried`; default `active` |
| keepReason, keptAt | string, date | set by Keep |
| buriedAt, costAtBurialInr | date, number | set by Bury |

`name` + `provider` must be unique.

## Zombie rules

| Rule | Condition | Example reason shown |
|---|---|---|
| Unused | last used 14 or more days ago | "Not used for 45 days" |
| Idle CPU | server or database with CPU under 5% | "Average CPU is only 2%" |
| Unattached | disk or IP that is not attached | "Not attached to any server" |

- **Any one** of these makes a resource a zombie.
- "No owner" is shown as an extra warning. It does not make a zombie alone.
- Unknown last-used date or CPU never counts as proof.
- Kept resources are left out for **30 days**, then checked again, so "keep" does not become "forget again".
- Buried resources are never checked.

## Money calculations

- Monthly waste = sum of `monthlyCostInr` of all current zombies
- Waste per second = monthly waste / (30 x 24 x 60 x 60)
- Live counter = waste per second x seconds since the page opened
- Saved so far = for each buried resource, `costAtBurialInr` / 30 x days since burial

A month is always 30 days. These are estimates, and the UI says so.

## API

| Method and path | Purpose |
|---|---|
| GET `/api/health` | Server and database status |
| GET `/api/resources` | List; filters: `status`, `type`, `zombie`, `search` |
| POST `/api/resources` | Add one |
| GET, PUT, DELETE `/api/resources/:id` | Read, edit, delete a record |
| POST `/api/resources/import` | Upload CSV |
| POST `/api/resources/:id/keep` | Body: `{ reason }`, 5-200 characters |
| POST `/api/resources/:id/bury` | Bury |
| POST `/api/resources/:id/resurrect` | Undo Bury or Keep, back to active |
| GET `/api/dashboard` | Totals and worst zombies by cost |
| GET `/api/graveyard` | Buried resources and savings |
| POST `/api/sample-data` | Load sample data, only when the database is empty |

Every error looks the same:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Please fix the fields below", "details": [] } }
```

Codes used: 400 bad input, 404 not found, 409 conflict (duplicate name, or an action not allowed in the current status), 413 file too large, 429 too many requests (100 a minute for each visitor), 500 unexpected. A 500 never shows internal details.

## CSV import

Columns: `name,provider,type,owner,monthly_cost_inr,avg_cpu_percent,last_used_date,attached`

- Dates are `YYYY-MM-DD`.
- Maximum 1 MB and 500 rows.
- Good rows are saved. Bad rows are returned with row number and reason.
- Missing columns reject the whole file with one clear message.

## Screens

```
+--------------------------------------------------------------+
| CLOUD ZOMBIE HUNTER     Dashboard | Resources | Graveyard    |
|                                                              |
|  Burned by zombies since you opened this page       ( moon ) |
|  Rs 0.4821                                          ( Rs     |
|  6 of your 10 resources look dead,                   5,220   |
|  and still cost Rs 34,070 a month.                   saved ) |
|    ____                                                      |
|   |o  o|    ____                                             |
|   |====|   |o  o|    ____                                    |
|   |====|   |====|   |o  o|                                   |
|===|====|===|====|===|====|===================================|
|  old-demo   black-    ml-exp      (names and monthly cost)   |
+--------------------------------------------------------------+
|  old-demo-server costs Rs 12,400 a month      [Bury] [Keep]  |
|  Not used for 45 days. Average CPU is only 2%. No owner.     |
+--------------------------------------------------------------+
```

1. **Dashboard:** counter, totals and the five most expensive zombies as racks in a graveyard. A taller rack costs more. The moon grows as savings grow. Selecting a rack shows its reasons, Keep and Bury.
2. **Resources:** table, search, filters, add, edit, delete, CSV upload.
3. **Graveyard:** a tombstone for each buried resource, savings, Resurrect.

Every screen has loading, empty and error states. It works on a phone and with a keyboard. Bury asks for confirmation and says: "This only updates your list. It does not delete the real resource."

## Technology

- **Client:** React, Vite, React Router, plain CSS
- **Server:** Node, Express, Mongoose, Zod (validation), Multer and csv-parse (CSV), express-rate-limit
- **Tests:** Vitest, Supertest, mongodb-memory-server, React Testing Library
- **Language:** JavaScript, to keep it easy to explain
- **Deploy:** Vercel (client), Render (server), MongoDB Atlas (database)

## Folder structure

```
client/src/  api/  components/  pages/  utils/
server/src/  config/  models/  routes/  controllers/  services/  middleware/  validation/
server/tests/
docs/
```

Routes only connect URLs. Controllers handle request and response. Services hold the logic.

## Tests that must exist

- Each zombie rule, including exact limits: 13 and 14 days, 4.9% and 5% CPU
- Unknown values do not create zombies
- Kept resources return after 30 days
- Money calculations
- API: add, invalid input, duplicate, keep, bury, resurrect, wrong-status action
- CSV: all good, mixed good and bad, missing column, too large
- UI: a zombie shows its reasons; Bury asks for confirmation

## Known limitations

- Data is entered by the user, not read from a real cloud account.
- No login, so anyone with the live link can change the demo data.
- Costs are estimates in INR using a 30-day month.
- Free hosting may be slow on the first request.
