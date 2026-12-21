# Problem Statement

## The problem

Teams create cloud servers, disks, databases and IP addresses for tests, demos and old projects, then forget them. Nobody is using them, but the bill keeps coming every month.

These are "zombie" resources: dead, but still eating money. They survive because:

1. Nobody has one simple list of what exists and who owns it.
2. A cloud bill shows the cost, but not whether the thing is still needed.
3. People are afraid to remove something without knowing why it is there.

## Problem in one line

> Small teams waste money on forgotten cloud resources because they cannot easily see which ones are unused, why they look unused, and who should decide.

## Who it is for

A developer or DevOps engineer in a small team who reviews cloud costs without a dedicated cost tool.

## The solution

**Cloud Zombie Hunter** is a web app that:

1. Takes a list of cloud resources, from a form or a CSV file.
2. Checks each one with clear, fixed rules.
3. Shows the zombies, the reason for each, and the money they waste.
4. Lets the user **Keep** a resource (with a reason) or **Bury** it.
5. Shows how much money burying has saved.

There is no AI inside the app. The same input always gives the same result, and every result can be explained.

## Main user story

> As a DevOps engineer, I upload my resource list and see which resources waste money and why, so I can decide what to keep or remove.

## It is successful when

- A user can go from CSV upload to seeing zombies without any help.
- Every zombie shows at least one plain reason.
- A bad CSV row gives a clear error and does not stop the good rows.
- Savings can be checked by hand from the saved data.

## Constraints from the assessment

| Constraint | What it means for us |
|---|---|
| MongoDB, Express, React, Node required | Core stack is fixed |
| "Small, functional application" | Few features, all fully working |
| Validation and error handling | Needed in both API and UI |
| Test the major workflows | Automated tests for rules and API, plus a manual check |
| Code0 must be used | 3-5 real activities, logged as they happen |
| Public GitHub repo and full README | No secrets committed, ever |
| Must explain every component | Simple code, no unnecessary libraries |

## Not included

- Connecting to a real AWS, Azure or GCP account
- Deleting real cloud resources
- Login and user accounts
- AI features
