# K. Implementation status

State of 26 December 2026. The first version of the core workflow runs from the app to the ML Service and back:

registration → consent → profile, questionnaire, preferences → mandatory constraints → scores → ranked list → comparison with one candidate → error message when the ML Service is stopped

![Matches, comparison and error](evidence/app-core-workflow.png)

The app has 12 screens. They follow the Figma prototype of the first pre-defense (RMM-9) and are in Russian like the prototype. From left to right: welcome, registration with consent, sign-in, setup steps 1 to 3 (about you, daily rhythm, living together); setup step 4 (housing), matches, candidate, compatibility, filters, own profile.

![The twelve screens](../../mobile/screens.png)

The prototype also shows data that the Backend API does not store or send: age and year of study, a text about the student, photo, district, type of housing, move-in date, number of roommates, the budget of a candidate, and hiding the profile. The app leaves them out instead of inventing them.

The students in the pictures are invented (`npm run seed`). The scores come from the rules, not from a trained model.

## Evidence

| What | Result | How to repeat |
|---|---|---|
| ML Service | 14 of 14 tests pass | `ml-service/README.md` |
| Backend API with a real PostgreSQL database and the real ML Service | 21 of 21 tests pass | `backend/README.md` |
| Mobile App | Type check passes, the Android bundle builds | `mobile/README.md` |
| Whole workflow in the web preview of the app | Completed in a browser at phone size, including the stopped ML Service, also after the change to the design of the prototype | `mobile/README.md` |

The first two rows, the type check and the bundle also run on every pull request (`.github/workflows/tests.yml`).

On 26 December 2026 Mirasbek also had the first version started in a browser, with the help of Claude, and then approved the new design.

## State by requirement

| Requirement | Exists | Missing |
|---|---|---|
| FR-01, FR-02 | Registration, sign-in, sign-out | Limit of attempts; the token is lost when the app closes |
| FR-03 | Name and university | Text about the student |
| FR-04, FR-12 | Questionnaire in steps, saved after each step; change of answers | Trial on a phone |
| FR-05, FR-06 | Preferences, constraints of both sides | More than 500 eligible candidates |
| FR-07 | The service can use an approved model | Real pairs, so no approved model exists |
| FR-08, FR-09 | Ranked list, similarities and differences | Trial with students |
| FR-10 | Page of a candidate with the data of the list | Own endpoint, message for a deleted profile |
| FR-11 | Screen "Filters", which changes the saved mandatory conditions | Filters that leave the saved preferences unchanged, as FR-11 requires |
| FR-13 | Consent | Deletion, withdrawal, final consent text |
| FR-14 | Error and Retry, no score | Trial on a phone |
| NFR-10 | Method named next to every score | Check with students |
| NFR-01, NFR-04 | Nothing measured | Load test, usability test |
| NFR-03 | No identity sent to the ML Service | Server in Kazakhstan, field list |

## What remains for the Midterm

1. Run the app on an Android phone. Until now it has run only in a browser.
2. Both developers review the code of their parts and can explain it. The first version was drafted with Claude, see `I-standards-and-ai-use.md`.
3. Repeat FT-01, FT-03, FT-06, FT-07 and FT-18 by hand on the phone.

Tasks, hours and responsibilities are in `G-sprint-plan.md`, section "Week 5 in detail".

## Known limits

- There are no automated tests of the app screens.
- There is no server yet. All parts run on one computer without HTTPS.
- Only invented data may be entered, because an account cannot be deleted yet.
