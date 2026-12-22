# Code0 Activity Log

Only write what really happened. These notes become the Code0 section of the README.

Code0's full answers are in [05-code0-answers.md](05-code0-answers.md).

## The 3 prompts to run

Commit your code to Git before you start, so every change Code0 makes is easy to see and undo.

### 1. Bug Hunter agent

```
Find real bugs in server/src and client/src. For each one give the file, the exact steps
to reproduce it, and the smallest fix. Do not change any files yet.
```

Then pick one finding, reproduce it yourself, and ask Code0 to fix it.

### 2. Test Writer agent

```
Read server/src/services/csvImport.js and server/tests/importAndReports.test.js.
Add 2 or 3 useful edge-case tests that are missing. Do not change the app code.
```

Then run `npm test` and read each new test.

### 3. Security Reviewer agent

```
Review the Express API in server/src for security problems before a public deployment.
List them by risk. Explain what an attacker could do in each case. Do not change any files yet.
```

Then fix one real problem, or write down why you accept it. For example, there is no
login and no limit on the number of requests.

## Activities

Code0 did the reviews and wrote the first version of the tests. The model's usage limit ran out
after that, so the fixes were made with Claude. Each activity says who did what.

`TODO` marks what only the developer can fill in. Remove every TODO before submitting.

### Activity 1: Looking for bugs

- **Agent and model used:** Bug Hunter, GPT-6-Luna through Codex, medium effort
- **What Code0 found or changed:** It reported one bug: a CSV upload fails if a resource with the same name and provider already exists, and the good rows in that file are not saved. It changed no files.
- **What was wrong or not useful:** The bug is not real. The code looks up existing resources by name for every provider, then compares name and provider together, so the duplicate is found before saving. Code0 called it "confirmed", but also said it had not run any tests.
- **What was checked, and how:** Code0's exact steps were run against the real API, with Claude's help and a temporary database. The duplicate row was reported, and `fresh` was imported. The same file was also tried with `shared` saved for AWS only, and both rows were imported.
- **What I checked myself:** TODO
- **Final result (commit link):** No code change was needed for this claim. While checking it, Claude found a different, real bug: a badly formed address returned 500 instead of 400. Claude fixed it and added a test (35af1a9).
- **Code0's answer:** [full text](05-code0-answers.md#1-bug-hunter)

### Activity 2: Adding CSV tests

- **Agent and model used:** Test Writer, GPT-6-Luna through Codex, medium effort
- **What Code0 found or changed:** It added three tests to `server/tests/importAndReports.test.js`: exactly 500 rows, a UTF-8 BOM with uppercase column names, and the same row twice in one file.
- **What was wrong or not useful:** The three ideas are good, but every test row has one comma too many. That makes 9 values for 8 columns, so the app correctly rejects the rows. Code0 could not run the tests because of an `EPERM` file permission error, so it did not notice.
- **What was checked, and how:** The same CSV text was sent to the real API, with Claude's help. As written, 0 rows were imported. With one comma removed, all three cases gave the result the tests expect.
- **What I checked myself:** I ran `npm test` on 22 December. All 45 backend tests and 6 website tests passed, including these three.
- **Final result (commit link):** Claude removed the extra commas and made two test names clearer. All three tests failed before that and pass now (52008f9). The full run is 45 backend and 6 website tests.
- **Code0's answer:** [full text](05-code0-answers.md#2-test-writer)

### Activity 3: Security review

- **Agent and model used:** Security Reviewer, GPT-6-Luna through Codex, medium effort
- **What Code0 found or changed:** Two risks. High: there is no login, so anyone who can reach the API can read, change or delete everything. Medium: there is no limit on the number of requests or on the size of lists. It changed no files.
- **What was wrong or not useful:** Nothing was wrong. The missing login was already listed as a known limitation in the README.
- **What was checked, and how:** The routes were read, and no login check exists. 200 create requests were sent at once, with Claude's help, and all 200 were accepted.
- **What I checked myself:** I opened `/api/resources` in a private browser window. All the data was shown without any login.
- **Final result (commit link):** Missing login: accepted for a public demo that has only sample data. Request limit: Claude added one of 100 requests a minute for each visitor, with a test (35af1a9). After deployment, the live API was found to count Render's proxy servers instead of visitors, so it now uses the address that Cloudflare sends (558d4e3). Lists still have no page limit, which is accepted for a small demo.
- **Code0's answer:** [full text](05-code0-answers.md#3-security-reviewer)
