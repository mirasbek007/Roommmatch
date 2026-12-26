# C. Risk register

## Rates and prices

| Value | Calculation | Source |
|---|---|---|
| 1 hour of work = 2,899 KZT | 463,834 KZT per month ÷ 160 hours | Average monthly wage in Kazakhstan, Q3 2026: Bureau of National Statistics, https://stat.gov.kz/ru/industries/laborand-income/stat-wags/. 160 hours is our assumption (4 weeks of 40 hours) |
| Fine = 648,750 KZT | 150 MCI × 4,325 KZT | Code on Administrative Offences, Article 79, part 3, fine for an individual: https://kodeksy-kz.com/ka/ob_administrativnyh_pravonarusheniyah/79.htm. The MCI of 2026 is 4,325 KZT; the value changes every year |

The work is not paid, so the hours are valued at the average wage. Hours of impact for R-01 to R-03 come from Sketch 3. Probabilities are our estimates, not measurements.

## Scales

| Level | Probability | Cost impact |
|---|---|---|
| Low | below 20% | below 30,000 KZT (about 10 hours) |
| Medium | 20% to 49% | 30,000 to 49,999 KZT (up to about 17 hours) |
| High | 50% or more | 50,000 KZT or more |

Rating: high and high is Critical; high and medium is High; medium and medium, or high and low, is Medium; the other combinations are Low.

## Register

Version 2, 25 December 2026, after the proof of concept and the first version of the workflow. Expected cost = probability × cost impact, where cost impact = hours × rate + direct cost. The list is sorted by expected cost.

| ID | Risk | Cause | Consequence | Probability | Impact, KZT | Rating | Expected cost, KZT | Owner | Response and mitigation |
|---|---|---|---|---|---|---|---|---|---|
| R-01 | Not enough labeled student pairs | Few volunteers; both students of a pair must answer | The model cannot be trained or evaluated, NFR-09 stays unproven | 70%, high | 57,980, high | Critical | 70% × (20 h × 2,899) = 70% × 57,980 = **40,586** | Ayan Matayev | Reduce: collect pairs in Sprint 1 with a form, before the app exists |
| R-02 | Schedule delay | Two people with 6 hours a week each, winter holidays and other courses | Integration and testing time shrinks, Must items are late | 50%, high | 72,475, high | Critical | 50% × (25 h × 2,899) = 50% × 72,475 = **36,238** | Ayan Matayev | Reduce: MVP cut to 63 h, reserve hours, weekly check of hours |
| R-05 | Personal data are exposed or stored against the law | Weak access checks, answers kept outside Kazakhstan or in the public repository | Fine, loss of trust, data collection stops | 5%, low | 677,740, high | Medium | 5% × (10 h × 2,899 + 648,750) = 5% × 677,740 = **33,887** | Mirasbek Idiatulla | Avoid and reduce: database in Kazakhstan, access tests in Sprint 1, no names sent to the ML Service, answers for training collected without names |
| R-03 | The model does not beat the baseline | Small dataset, weak features, or the rules are already good | SC2 is not met, features and data must be revised | 50%, high | 43,485, medium | High | 50% × (15 h × 2,899) = 50% × 43,485 = **21,742** | Mirasbek Idiatulla | Accept with a fallback: rules rank candidates until a model passes the gate (ADR-2) |
| R-07 | Answers are careless or untrue | Students skip through questions or present themselves better | Noisy labels and wrong matches | 40%, medium | 28,990, low | Low | 40% × (10 h × 2,899) = 40% × 28,990 = **11,596** | Ayan Matayev | Reduce: at most 12 questions, one repeated check question, drop inconsistent answer sets |
| R-09 | Code drafted with AI has a defect we do not see, or we cannot explain it | The first version was written quickly and the authors have not studied all of it | A hidden defect, or lost marks at the design review | 40%, medium | 23,192, low | Low | 40% × (8 h × 2,899) = 40% × 23,192 = **9,277** | Ayan Matayev | Reduce: both developers read and run their parts before 4 January; no merge without review; tests for every requirement |
| R-04 | Mobile App and Backend API do not fit together | Contracts change while two people build the two parts | Rework of screens and requests | 25%, medium | 34,788, medium | Medium | 25% × (12 h × 2,899) = 25% × 34,788 = **8,697** | Ayan Matayev | Reduce: a test sends real requests through all parts on every pull request; contract changes are agreed first |
| R-06 | Students cannot complete core tasks | Long questionnaire, unclear explanations | NFR-04 fails, screens are redesigned | 30%, medium | 23,192, low | Low | 30% × (8 h × 2,899) = 30% × 23,192 = **6,958** | Ayan Matayev | Reduce: try the Figma prototype with 2 students in Sprint 1 |
| R-08 | No suitable server for the final demo | The ML Service and the database need a paid or unstable host | The demo cannot be shown from the server | 30%, medium | 17,394, low | Low | 30% × (6 h × 2,899) = 30% × 17,394 = **5,218** | Mirasbek Idiatulla | Reduce: rent one server in Almaty from 25 January (15,440 KZT, in the cost plan); keep a local start and a recorded demo as backup |

Total expected cost: 174,199 KZT.

**Uncertainty.** All probabilities and hours of impact are our judgement; no data from earlier projects exist. If every probability were 10 percentage points higher, R-01, R-05 and R-02 would still be the three largest risks, but R-05 would become the first, because of the fine.

**Changes after the proof of concept.**

| Risk | Change | Evidence |
|---|---|---|
| R-04 | Probability 40% to 25% | One test already sends real requests through the Backend API, the database and the ML Service. The Mobile App uses the same endpoints |
| R-03 | Unchanged, 50% | The simulation says how reliable the experiment is. It says nothing about real students |
| R-08 | Response names a price | Price list of a hosting company with servers in Almaty, see `G-sprint-plan.md` |
| R-09 | New | The first version was drafted with AI |

R-05 has a medium rating although its expected cost is third: it is unlikely, but one case is expensive. Risks of the Mobile App, the schedule and the data collection belong to Ayan Matayev; risks of the model and the server belong to Mirasbek Idiatulla. Each of us builds these parts.

## Response plans

| Risk | Trigger | Action |
|---|---|---|
| R-01 Not enough labeled student pairs | On 10 January fewer than 50 labeled pairs are collected (half of the 100 needed). | Ayan invites 10 more students in person within 3 days. If there are fewer than 100 pairs on 17 January, the contingency plan below starts. |
| R-02 Schedule delay | At the weekly check on Sunday, unfinished Must work of either developer is more than 3 hours behind the plan. | The reserve hours are used on the same day. If the delay stays above 3 hours after one week, FR-12 (questionnaire update) moves to Should and frees 3 hours; we agree this with the supervisor. |
| R-05 Personal data are exposed or stored against the law | Test SEC-01 fails, or a file with answers of students is found in the repository or on a server outside Kazakhstan. | Mirasbek takes the server offline or removes the file the same day, corrects the cause and repeats the test. Ayan informs the supervisor and the affected students. |
| R-03 The model does not beat the baseline | The evaluation gate reports FAILED on at least 100 real pairs. | The ML Service keeps the rules (this is automatic). The result is reported as it is. Mirasbek then compares Random Forest and Gradient Boosting, after the course if no hours are left. |
| R-07 Answers are careless or untrue | More than 20% of the answer sets fail the repeated check question. | Ayan removes these sets before the labels are looked at, reports how many, and invites replacements if fewer than 100 pairs remain. |
| R-09 Code drafted with AI | On 3 January one of us cannot explain a file of the own part, or a review finds a defect that no test caught. | The first hour of Week 5 goes to that file. The defect gets a test before it is corrected. |
| R-04 Parts do not fit together | The tests of a pull request fail after a change of an endpoint. | The change is not merged until both sides work. |
| R-06 Students cannot complete core tasks | One of 2 students needs help with a task in the prototype. | Ayan simplifies that screen before the usability test in Week 8. |
| R-08 No suitable server | No server answers from a phone on 29 January. | Response times are measured on a laptop and reported as such. The demonstration runs on the laptop in the local network, with a recorded video as backup. |

## Contingency plan for the critical risk R-01

R-01 has the largest expected cost, and without labeled pairs the main research question has no answer.

**Trigger.** Fewer than 100 labeled pairs on 17 January 2027.

| Step | Date | Action |
|---|---|---|
| 1 | 18 to 24 January | Collection continues with a fourth group of up to 10 students (45 more pairs at most). It takes 3 of Ayan's reserve hours |
| 2 | 24 January | Pairs are counted. With 100 or more, the evaluation gate runs in the same sprint and the plan goes on |
| 3 | From 25 January | With fewer than 100, the experiment stops. The app keeps the rules, and the report says that the comparison was not possible |

| Effect on | If step 1 is enough | If the experiment stops |
|---|---|---|
| Scope | None | NFR-09 and success criterion SC2 are reported as not met. PB-20 shrinks from 4 h to 2 h: Mirasbek reports the synthetic check and its limits. All functions for students stay |
| Architecture | None | None. ADR-2 already separates the scorers: the ML Service ranks by rules and says so. A model can be added later without changes in the app |
| Schedule | The gate runs on 25 to 31 January, at the end of Sprint 2 | Week 5 and Week 6 results are not touched. The evaluation report of Weeks 7 and 8 has usability and performance results and a negative result for the model |
| Cost | 3 h × 2,899 = 8,697 KZT of work. Ayan's reserve falls from 5 h to 2 h | The same 8,697 KZT, minus 2 h × 2,899 = 5,798 KZT that PB-20 no longer needs. Net 2,899 KZT. No money is spent |

**Condition.** The supervisor asked for machine learning (FB-01) and must agree before 17 January that the second case is acceptable. This question is still open.

## Link to the first pre-defense register

| PA2 | Pre-Defense 1 |
|---|---|
| R-01 | R01 |
| R-02 | R03, R12 |
| R-03 | R02 |
| R-04 | R04 |
| R-05 | R05 |
| R-06 | R06 |
| R-07 | R07 |
| R-08 | R09 |
| R-09 | new |

R08, R10 and R11 of the first register (feedback changes, Git conflicts, unverified sources) stay under observation there; they have no separate cost here.
