# Code0 Answers

These are the answers Code0 gave on 22 December 2026, copied from its chat. Only the lines that list the commands it ran were left out, and the layout was tidied. Some of what it says is wrong. The [activity log](03-code0-log.md) explains what was checked.

Model: GPT-6-Luna through Codex, medium effort.

## 1. Bug Hunter

**Prompt**

> Find real bugs in server/src and client/src. For each one give the file, the exact steps to reproduce it, and the smallest fix. Do not change any files yet.

**Answer** (1m 12s, 35k tokens)

> I found one confirmed bug in `server/src/services/csvImport.js`.
>
> **CSV import can reject valid rows as duplicates**
>
> When a resource named `shared` exists for AWS, importing `shared` for Azure should succeed because the unique key is `(name, provider)`. The import precheck fetches existing records by name, but its key comparison is provider-specific. If the Azure resource is already in the database, it can be missed by that precheck; MongoDB then rejects the bulk insert on the unique index. That makes the request fail instead of reporting the duplicate row while importing any other valid rows.
>
> **Reproduce**
>
> 1. Add `shared` with provider `azure`.
> 2. Upload a CSV with these rows:
>
> ```csv
> name,provider,type,owner,monthly_cost_inr,avg_cpu_percent,last_used_date,attached
> shared,azure,server,,100,10,,true
> fresh,aws,server,,100,10,,true
> ```
>
> 3. The precheck should identify the first row as a duplicate and import `fresh`; instead, the request fails when MongoDB rejects the batch.
>
> Smallest fix: make the database precheck match the `(name, provider)` pairs from the CSV, so it can classify duplicates before calling `insertMany`.
>
> I reviewed the current working tree; `git status --short` showed no local changes. I did not edit files or run tests.

## 2. Test Writer

**Prompt**

> Read server/src/services/csvImport.js and server/tests/importAndReports.test.js. Add 2 or 3 useful edge-case tests that are missing. Do not change the app code.

**Answer** (40s, 5.9k tokens)

> Added three edge-case tests to importAndReports.test.js:
>
> - Imports exactly 500 valid rows, covering the maximum allowed row count.
> - Accepts a UTF-8 BOM and uppercase column names.
> - Imports the first of two identical rows and reports the second as a duplicate with its row number.
>
> I did not change app code. The test command, `npm test --prefix server -- --run tests/importAndReports.test.js`, could not start: Vitest hit `EPERM` while writing its temporary config under `server/node_modules/.vite-temp`.

## 3. Security Reviewer

**Prompt**

> Review the Express API in server/src for security problems before a public deployment. List them by risk. Explain what an attacker could do in each case. Do not change any files yet.

**Answer** (46s, 22k tokens)

> **1. High: The API has no authentication or authorization**
>
> app.js, resourceRoutes.js, reportRoutes.js
>
> Confidence: high. The route trees are mounted without an access check. Anyone who can reach the API can read resource records and reports, create or import records, and update, bury, resurrect, or delete them. An attacker could expose operational and cost data, corrupt the dataset, or erase it. CORS only limits which browser pages can read cross-origin responses; it does not restrict direct HTTP clients. Fix: require server-side authentication and authorize each operation before exposing the API publicly.
>
> **2. Medium: Reads and writes have no pagination or request-rate controls**
>
> resourceService.js, reportService.js, resourceRoutes.js
>
> Confidence: high. List, dashboard, and graveyard queries can load every matching record, and resource creation has no per-client throttling. An attacker could repeatedly send valid creates to grow the database, then hammer full collection reads and reports to consume database, memory, and CPU resources. CSV uploads are capped at 1 MB and 500 rows, which limits each import but does not limit repeated requests. Fix: paginate and cap report results, add rate limits, and apply appropriate request and database quotas.
>
> **Checked**
>
> Input schemas constrain resource fields and query filters; search text is regex-escaped. CSV uploads have per-file size and count limits, and error responses hide unexpected server errors. These controls reduce some risks but do not address unrestricted access or repeated requests.
>
> The working tree has no `server/src` diff; `server/tests/importAndReports.test.js` is modified, so this review does not cover that test change.
>
> Overall risk: high for public deployment until access control is in place.
