# J. Acceptance tests

One test per scenario. "Automated" tests run with the commands in `backend/README.md` and `ml-service/README.md`. "Planned" tests do not exist yet. The preparation of FT tests is a clean database.

## Functional tests

| Test | Requirement | Scenario and input | Expected result | State |
|---|---|---|---|---|
| FT-01 | FR-01 | Register with a new email and a password of 8 or more characters; repeat with a password of 7 characters | 201 and one account; 400 and no account | Automated |
| FT-02 | FR-01 | Send the same registration 10 times at once, then with the email in capital letters | One 201, all others 409, one account | Automated |
| FT-03 | FR-02 | Sign in with correct data | 200 and a token that opens the own data | Automated |
| FT-04 | FR-02 | Sign in with a wrong password, and with an unknown email | 401 in both cases | Automated |
| FT-05 | FR-03 | Save a profile and read it; send the id of another student with it | Same values returned; 400, the other profile is unchanged | Automated |
| FT-06 | FR-04 | Save a complete questionnaire and read it | Same values returned | Automated |
| FT-07 | FR-04 | Leave out one answer; send cleanliness 6, bedtime 30, an unknown option, an unknown field | 400 that names the field; nothing is saved | Automated |
| FT-08 | FR-05 | Save preferences with mandatory marks; send minimum 200,000 and maximum 100,000 KZT | Same values returned; 400, old values stay | Automated |
| FT-09 | FR-06 | 20 students: fitting, other city, budget 1 KZT outside the range, smoker, hidden, blocked, incomplete. Then a candidate's own constraint against the searching student | Exactly the expected names, in both directions | Automated |
| FT-10 | FR-07 | Request with an approved model file and 5 candidates | Method "model", its version, 5 scores from 0 to 1 | Automated |
| FT-11 | FR-07 | Five kinds of invalid answers | 422 and no score | Automated |
| FT-12 | FR-08 | Candidates with the same, similar and opposite answers; the same request again | Order: same, similar, opposite; identical second list | Automated |
| FT-13 | FR-09 | Compare two students with known answers | Every similarity and difference equals the stored answers | Automated |
| FT-14 | FR-10 | Open a candidate; open a deleted one | Profile without email; 404 and a message | Planned |
| FT-15 | FR-11 | Filter by budget and city together, then clear | Only candidates that meet both; then the full list | Planned |
| FT-16 | FR-12 | Change the bedtime from 23:30 to 03:00 with one early and one late candidate | The order of the two candidates changes | Automated |
| FT-17 | FR-13 | Save a profile, answers and preferences without consent | 403 each time, nothing is saved | Automated |
| FT-18 | FR-14 | ML Service stopped, returns 503, does not answer, returns a wrong candidate or the score 1.7; damaged model file | 503 and no score within 5 s; the app shows a message and Retry | Automated for the services; app checked by hand |
| FT-19 | FR-06 | No other student fits | 200 and an empty list; the app shows a message | Automated for the Backend API; app planned |
| FT-20 | FR-02 | Sign out and use the old token | 401 | Automated |
| FT-21 | FR-13 | Delete an account with data in every table | No row with this id remains in any table | Planned |
| FT-22 | FR-15 | A third student requests a conversation of two others | 403 | Not in this course |
| FT-23 | FR-16 | Enter a wrong code, then the emailed code | 400 and no mark; then the mark appears | Planned |
| FT-24 | FR-17 | Report with a reason, and without one | Stored as "open"; 400 | Planned |
| FT-25 | FR-18 | Save and remove a candidate; look at the list of another student | Appears and disappears; never in the other list | Planned |
| FT-26 | FR-19 | Administrator and student open the reports; a blocked student signs in | Reports; 403; 403 | Planned |
| FT-27 | FR-20 | Hide the profile, then show it | Absent from every list, then present | Planned (filter tested in FT-09) |

## Nonfunctional tests

| Test | Requirement | Scenario and conditions | Expected result | State |
|---|---|---|---|---|
| PERF-01 | NFR-01 | 100 candidates, 5 parallel users, 100 standard and 100 recommendation requests, on the server in Almaty | 95% within 2 s and 5 s | Planned, Week 8 |
| SEC-01 | NFR-02 | Call every endpoint except registration and sign-in without a token | 401 every time | Automated |
| SEC-04 | NFR-02 | Read the stored password and session | bcrypt hash; no token in the database | Automated |
| SEC-06 | NFR-03 | Read what the ML Service and other students receive | No id, name or email to the ML Service; no email to students | Automated |
| SEC-07 | FR-02 | Use a token after its expiry | 401 | Automated |
| PRV-01 | NFR-03 | Compare the database fields with the field list; look up the address of the server | Every field has a purpose; the server is in Kazakhstan | Planned |
| UX-01 to UX-05 | NFR-04 | 5 to 8 students: sign in, questionnaire, preferences, open matches, find one similarity and one difference | At least 80% finish each task without help | Planned, Week 8 |
| REL-01 | NFR-05 | Send the same registration and the same questionnaire 10 times at once | One row each | Automated |
| MNT-01 | NFR-06 | A new developer follows the README on a clean computer | All parts run within 30 minutes | Planned |
| CMP-01 | NFR-07 | UX-01 to UX-05 on Android 13 and 15 | All tasks pass | Planned |
| DI-01 | NFR-08 | Insert answers for a missing user, a second set, and noise 6 | The database refuses all three | Automated |
| ML-01 | NFR-10 | A model trained on synthetic pairs, or one that failed the gate | The service uses the rules and says so | Automated |
| ML-02 | NFR-09 | Exchange the two students of a pair, 200 times | Identical features | Automated |
| ML-03 | NFR-09 | Split 135 pairs by group | No student in both training and test data | Automated |
| ML-04 | NFR-09 | Pairs with two, one and missing answers | Label 1, label 0, pair left out | Automated |
| ML-05 | NFR-09 | F1 0.80 against 0.70; 0.73 against 0.70; 99 pairs | Passed; failed; failed | Automated |
| ML-06 | NFR-09 | Run the gate on at least 100 real pairs | F1 more than 0.05 above both baselines | Planned, Week 8 |
| XP-01 | NFR-10 | Read every screen with a score | It names the method, says "automatically", promises nothing | Planned; the three screens with a score already have the text |
