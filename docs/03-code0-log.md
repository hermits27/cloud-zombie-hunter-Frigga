# Code0 Activity Log

Only write what really happened. These notes become the Code0 section of the README.

Save screenshots in `docs/screenshots/code0/`.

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

Copy this block for each activity.

### Activity N: title

- **Agent and model used:**
- **What Code0 found or changed:**
- **What was wrong or not useful:**
- **What I checked myself, and how:**
- **Final result (commit link):**
- **Screenshot:**
