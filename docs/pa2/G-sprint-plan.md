# G. Effort estimate, schedule and sprint plan

Version 2, 25 December 2026. Version 1 planned the ranked list for 31 January. The assignment asks for a working core scenario at the Midterm in Week 5, so the order of the work changed. The total hours did not.

## Available hours

| Name | Part of the project | Hours per week | Weeks 5 to 10 |
|---|---|---|---|
| Ayan Matayev | Mobile App, design, collection of pairs, usability | 6 | 36 |
| Mirasbek Idiatulla | Backend API, database, ML Service | 6 | 36 |
| Total |  | 12 | 72 |

RoommateMatch is a graduation project of two students. This package is our team submission. The hours per week are from the Project Sketch. The estimates of each item must be confirmed by the developer who does the work; for the items of Mirasbek this is still PENDING.

**Remaining course workload.** Week 4 (6 h) goes to this package and the design review, Weeks 5 to 10 (36 h) to the backlog, and Week 11 (6 h) to the final report, the slides and the demonstration. That is 48 h for each of us.

## Must items and capacity

|  | Hours | Capacity | Result |
|---|---|---|---|
| **Ayan**, Must items of SRS 1.0 | 43 | 36 | 7 h too many |
| **Ayan**, MVP | 31 | 36 | fits, 5 h in reserve |
| **Mirasbek**, Must items of SRS 1.0 | 37 | 36 | 1 h too many |
| **Mirasbek**, MVP | 32 | 36 | fits, 4 h in reserve |
| Whole project, Must items of SRS 1.0 | 80 | 72 | 8 h too many |
| Whole project, MVP | 63 | 72 | fits, 9 h in reserve |

**Scope reduction.** FR-10, FR-11, NFR-06, NFR-07 moved from Must to Should (17 h). Reasons are in `A-srs.md`, section "Changes from version 1.0".

**How the hours were estimated.** Bottom-up, separately for each developer and item. They are judgements, not measurements, because there is no earlier project to compare with. The reserve is 9 h of 72 (13%).

## Milestones

| Course week | Dates | Milestone of the course | What we show |
|---|---|---|---|
| 4 | 28 December to 3 January | Assignment 2, design review | This package, the proof of concept, the first version of the workflow |
| 5 | 4 to 10 January | Midterm | The core workflow on an Android phone, initial tests, progress against this plan |
| 6 | 11 to 17 January | Assignment 3 | Integrated Must features so far, tagged release `v0.2.0`, tests on every pull request, reviews by the other developer; at least 100 labeled pairs |
| 7 and 8 | 18 to 31 January | Assignment 4 | Result of the evaluation gate, usability test with 5 to 8 students, security tests, response times on the server in Almaty |
| 9 and 10 | 1 to 14 February | Endterm | Complete MVP, documentation, readiness review |
| 11 | 15 to 21 February | Final defense | Report, slides, demonstration |

The dates assume that Week 3 of the course is 21 to 27 December 2026.

## Sprints

| Sprint | Weeks | Goal | Ayan's hours | Mirasbek's hours |
|---|---|---|---|---|
| 1 | 5 and 6 | The core workflow works on a phone, and 100 labeled pairs are collected | 11 of 12 | 11 of 12 |
| 2 | 7 and 8 | The model, the app and the response times are evaluated | 11 of 12 | 11 of 12 |
| 3 | 9 and 10 | The MVP is complete, documented and runs on a server | 9 of 12 | 10 of 12 |

Hours of each item by week, Ayan + Mirasbek:

| Item | Week 5 | Week 6 | Weeks 7 and 8 | Weeks 9 and 10 | Total |
|---|---|---|---|---|---|
| PB-01 Database schema with constraints, idempotent writes | 0 + 1 |  |  |  | 1 |
| PB-02 Registration | 2 + 1 | 0 + 1 |  |  | 4 |
| PB-03 Sign-in and sign-out |  | 1 + 1 |  | 0 + 1 | 3 |
| PB-04 Lifestyle questionnaire | 1 + 0 | 3 + 0 | 0 + 1 | 0 + 1 | 6 |
| PB-05 Security |  | 0 + 2 |  |  | 2 |
| PB-06 Collect labeled pairs from 30 students | 2 + 0 | 2 + 2 |  |  | 6 |
| PB-07 Student profile |  |  |  | 2 + 2 | 4 |
| PB-08 Preferences and mandatory constraints |  |  | 2 + 1 |  | 3 |
| PB-09 Candidate discovery | 0 + 2 |  | 1 + 1 |  | 4 |
| PB-10 Compatibility prediction | 0 + 1 |  | 0 + 1 | 0 + 1 | 3 |
| PB-11 Ranking |  |  | 2 + 1 | 0 + 1 | 4 |
| PB-12 Privacy |  |  |  | 1 + 0 | 1 |
| PB-13 Honest presentation of scores |  |  |  | 1 + 0 | 1 |
| PB-14 Compatibility explanation |  |  | 1 + 0 | 1 + 1 | 3 |
| PB-15 Questionnaire update |  |  |  | 2 + 1 | 3 |
| PB-16 Consent and account deletion |  |  |  | 1 + 2 | 3 |
| PB-17 Matching error handling |  |  | 1 + 1 |  | 2 |
| PB-18 Performance |  |  | 0 + 1 |  | 1 |
| PB-19 Usability |  |  | 4 + 0 | 1 + 0 | 5 |
| PB-20 Train the model and run the evaluation gate |  |  | 0 + 4 |  | 4 |
| **Total** | **5 + 5** | **6 + 6** | **11 + 11** | **9 + 10** | **63** |
| Capacity | 6 + 6 | 6 + 6 | 12 + 12 | 12 + 12 | 72 |

**Order of the work.** The critical path is PB-06 (pairs), PB-20 (evaluation gate), Assignment 4: a delay of the pairs moves the result of the experiment directly. The second path is PB-02 and PB-04, then PB-09 to PB-11, then PB-19 (usability test).

## Week 5 in detail: 4 to 10 January 2027

**Goal.** On an Android phone, a new student registers, answers the questionnaire, sets preferences, sees ranked candidates and compares the answers with one of them. If the ML Service is stopped, the phone shows an error and no score.

**Start.** The first version of 25 December runs these steps in a browser with invented students ([K-implementation-status.md](K-implementation-status.md)).

| Task | Item | Responsible | Hours | Depends on | Accepted when |
|---|---|---|---|---|---|
| T1. Start the database from the README on Mirasbek's computer, compare the schema with the data model | PB-01 | Mirasbek | 1 | none | DI-01 and REL-01 pass there |
| T2. Review `AuthModule` | PB-02 | Mirasbek | 1 | T1 | Mirasbek can explain every function; FT-01 to FT-04 and FT-20 pass |
| T3. Run the app on an Android phone with Expo Go, correct sign-in and registration | PB-02 | Ayan | 2 | T1 | FT-01 and FT-03 repeated by hand on the phone |
| T4. Try the questionnaire on the phone, correct what is hard to read or press | PB-04 | Ayan | 1 | T3 | FT-06 and FT-07 repeated by hand on the phone |
| T5. Review the check of mandatory constraints | PB-09 | Mirasbek | 2 | T1 | FT-09 and FT-19 pass; one more case is added |
| T6. Review the call of the ML Service and its failures | PB-10 | Mirasbek | 1 | T1 | FT-10, FT-11 and FT-18 pass; the error appears on the phone when the service is stopped |
| T7. Prepare the form with consent text for labeled pairs and invite three groups of 10 students | PB-06 | Ayan | 2 | answer of the supervisor about approval | On 10 January at least 50 pairs are labeled |

Total: 5 h of 6 for each of us. The sixth hour is the reserve and the rehearsal of the Midterm.

**Not in Week 5:** account deletion, performance, usability test, server, model on real pairs, search filters, chat.

**If Week 5 is late:** T7 and T3 go first. T4 can move to Week 6, because the questionnaire already works in the browser.

Until FR-13 is finished in Sprint 3, the app contains only test accounts with invented data, also in the usability test. The labeled pairs are collected separately, on a form with its own consent text and without names. The answers are kept on one computer in Kazakhstan, not in a foreign online form.

## Resources and cost

| Resource | Calculation | KZT |
|---|---|---|
| Work, MVP | 63 h × 2,899 | 182,637 |
| Work, reserve | 9 h × 2,899 | 26,091 |
| Server in Almaty from 25 January to 24 February: 2 processors, 4 GB of memory, 40 GB of disk | 1 month × 15,440 | 15,440 |
| Android phone, laptops | Our own | 0 |
| Expo Go, NestJS, PostgreSQL, scikit-learn, public GitHub repository | Free | 0 |
| **Total** |  | **224,168** |

Only the server costs money: 15,440 KZT. The work is not paid and is valued at the average wage, see `C-risk-register.md`. The price is the plan "VPS Run" at https://mnogoweb.kz/vps-kazakhstan.html, read on 25 December 2026; the plan must be ordered in Almaty, because the company also has servers abroad. The expected cost of risks (174,199 KZT) is not part of this total.

## What the Mobile App needs from the server part

| Needed for | What | Until |
|---|---|---|
| T3, T4 | Backend API runs on a computer in the same network; endpoints do not change without agreement | 6 January 2027 |
| Usability test | Constraints, ranking and error answers reviewed | 24 January 2027 |
| Response times, demonstration | Server in Almaty; the setup uses Mirasbek's reserve hour of Sprint 2 | 29 January 2027 |
| Endterm | Account deletion | 7 February 2027 |

If something is late, Ayan continues with the first version of the Backend API.

## Control

Each Sunday both of us write the hours spent on every item in YouTrack and compare the state with the plan. A delay of more than 3 hours is the trigger of risk R-02.
