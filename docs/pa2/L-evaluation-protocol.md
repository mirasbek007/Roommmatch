# L. Evaluation protocol

Fixed on 25 December 2026, before any label of a real student exists. A later change must be written here with its date and reason, before the results are seen.

## 1. Machine learning (SC2, NFR-09)

| Part | Decision |
|---|---|
| Question | Does a trained model predict mutual acceptance better than the rules? |
| Data | Questionnaire answers of at least 30 students in 3 groups of 10, and yes or no answers about each other member of the group. This gives up to 135 pairs |
| Label | 1 if both students say yes, 0 if at least one says no. A pair with a missing answer is left out |
| Provenance | Collected by Ayan Matayev from volunteers, 7 to 17 January 2027, with written consent for research and without names. The date, the wording of the form, the number of invited students and the number of removed answer sets are recorded |
| Storage | One computer in Kazakhstan. Never in the repository (`data/real/` is ignored by Git) |
| Baselines | `RuleBasedScorer` with fixed weights (`rules-1`), and the majority class |
| Model for the decision | Logistic Regression with standardized features. Random Forest and Gradient Boosting are compared only as exploration, and cannot pass the gate, because choosing the best of several models on the same small data would favor luck |
| Split | Train on all groups but one, test on the remaining one, repeat for every group |
| Against leakage | Groups share no student, so no student is in both training and test data. Scaling, thresholds and the majority class use training pairs only. The rule weights were fixed before the collection |
| Metric | Mean F1 of the class "mutually acceptable" over the test groups |
| Threshold | At least 100 pairs, and F1 of the model more than 0.05 above both baselines |
| Also reported | Precision, recall, number and share of positive pairs, F1 of each group. The code prints only F1 today; precision and recall are added in PB-20 before the real files are opened |
| Evidence | Output of `experiment.run_gate`, the commit, and the numbers above. The data themselves are not published |

**Result whatever it is.** The first run on the complete real data is the result. If the gate fails, this is reported as a negative result.

**Limits.** The label is a stated wish and not a successful life together. Thirty volunteers do not represent all students. In simulations, a truly better model is missed in about 16% of experiments of this size.

## 2. Application

| Success criterion | Procedure | Conditions and data | Threshold | Evidence |
|---|---|---|---|---|
| SC1. Core functions work | Automated FT, SEC, REL and DI tests | Clean PostgreSQL database, real ML Service, invented students | All tests of Must requirements pass | Test output with commit |
| SC3. Usability (NFR-04) | UX-01 to UX-05, one student at a time; the observer may not help | 5 to 8 students who did not build the app, one Android phone, test accounts with invented data | At least 80% finish each task without help. With 5 students, this is 4 | Table with task, success, time and number of hints |
| Response time (NFR-01) | 100 standard and 100 recommendation requests from 5 parallel users after 10 warm-up requests | Server in Almaty, 100 eligible candidates, fixed model version | 95th percentile below 2 s and 5 s | Output of the script, server size, commit |
| Reliability (NFR-05) | REL-01 and FT-18 | As SC1 | No duplicate rows, no invented score | Test output |

The baseline of the usability test is the target of 80%, because there is no earlier version to compare with.
