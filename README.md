# RoommateMatch: Assignment 2

Project plan, requirements and design of RoommateMatch, a mobile application that helps university students compare habits before they choose a roommate.

- **Report:** [RoommateMatch_PA2_Report.pdf](docs/pa2/report/RoommateMatch_PA2_Report.pdf)
- **All documents:** [docs/pa2](docs/pa2/README.md)
- **State of the code:** [implementation status](docs/pa2/K-implementation-status.md)
- **Task board:** https://ayanshayan.youtrack.cloud/projects/RMM
- **Diploma project:** https://github.com/AyanShayan/roommate-matching-app

This repository contains only the work for Assignment 2. The history before 25 December 2026, the interviews, the literature review and the Pre-Defense 1 documents stay in the diploma project repository.

## What runs

The first thin version of the core workflow: a student registers, answers the questionnaire and sees ranked candidates. Candidates are ranked by rules, because no model has been trained on real students yet.

Start the parts in this order. Each README has the commands for start and tests.

1. [ml-service](ml-service/README.md): Python, compatibility scores
2. [backend](backend/README.md): NestJS and PostgreSQL
3. [mobile](mobile/README.md): Expo app

## Contributors

| Student | GitHub | Responsible for |
|---|---|---|
| Ayan Matayev (SE-2402) | [AyanShayan](https://github.com/AyanShayan) | Requirements, backlog and traceability, risk register, project plan, mobile app |
| Mirasbek Idiatulla (SE-2422) | [mirasbek007](https://github.com/mirasbek007) | Architecture and design decisions, acceptance tests, evaluation protocol, proof of concept (ML Service), backend and database |

The table shows who answers for a part, not who wrote it. The full division is in [Individual contributions](docs/pa2/M-contributions.md).

## Project

Supervisor: Tomiris Zhaksylyk, Astana IT University.

Almost all text and code of this assignment was drafted with Claude. See the [AI Use Statement](docs/pa2/I-standards-and-ai-use.md) and the [key prompts](docs/pa2/prompts/key-prompts.md).
