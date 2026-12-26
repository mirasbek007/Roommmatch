# K. Implementation status

State of 25 December 2026. The first version of the core workflow runs from the app to the ML Service and back:

registration → consent → profile, questionnaire, preferences → mandatory constraints → scores → ranked list → comparison with one candidate → error message when the ML Service is stopped

![Matches, comparison and error](evidence/app-core-workflow.png)

The students in the pictures are invented (`npm run seed`). The scores come from the rules, not from a trained model.

## Evidence

| What | Result | How to repeat |
|---|---|---|
| ML Service | 14 of 14 tests pass | `ml-service/README.md` |
| Backend API with a real PostgreSQL database and the real ML Service | 21 of 21 tests pass | `backend/README.md` |
| Mobile App | Type check passes, the Android bundle builds | `mobile/README.md` |
| Whole workflow in the web preview of the app | Completed once in a browser at phone size, including the stopped ML Service | `mobile/README.md` |

The first two rows, the type check and the bundle also run on every pull request (`.github/workflows/tests.yml`).

On 26 December 2026 the first version was also started on a computer of the team, in a browser and with the help of Claude.

## State by requirement

| Requirement | Exists | Missing |
|---|---|---|
| FR-01, FR-02 | Registration, sign-in, sign-out | Limit of attempts; the token is lost when the app closes |
| FR-03 | Name and university | Text about the student |
| FR-04, FR-12 | Questionnaire, change of answers | Trial on a phone |
| FR-05, FR-06 | Preferences, constraints of both sides | More than 500 eligible candidates |
| FR-07 | The service can use an approved model | Real pairs, so no approved model exists |
| FR-08, FR-09 | Ranked list, similarities and differences | Trial with students |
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
