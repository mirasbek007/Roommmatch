# Key AI prompts

The assignment asks to keep the key prompts in the repository. Tool: Claude (Anthropic), Claude Code.

## 25 December 2026: completion of Assignment 2

Files given to the tool: the assignment, the PA1 report, the Pre-Defense 1 report, the YouTrack evidence, and the [diploma project repository](https://github.com/AyanShayan/roommate-matching-app).

Prompt, as written:

> can u do this assignment using all this documents ,all nessary links and other information in the documents first of tell me is enough information or u need more

The tool compared the draft in `docs/pa2` with the assignment and produced:

- the first version of `backend/` and `mobile/`, their tests, and `.github/workflows/tests.yml`;
- documents J, K, L, the draft of M, and this file;
- the new order of the work in G, the scales and the contingency plan in C, the business rules in A, the interfaces and deployment decisions in D;
- the new version of the report and the slides.

Second prompt, as written:

> can u open new repository maybe so it will be separetly from diplomawork

The tool moved the documents, the code and their history to this repository.

Answer to the question about its visibility, as written:

> yes public

## 26 December 2026: team submission, contributions and app design

Prompts of Mirasbek, as written and in order. Short messages that did not change the submission are left out, for example questions about how to open the app.

1. The final repository. The tool copied the documents, the code and their history there and updated the links.

   > https://github.com/mirasbek007/Roommmatch  
   > this is the new repo add all nessary things or u can duplicate something from repo that was before

2. Team submission. The tool changed the report and the slides from individual to team work. The second prompt came with the assignment, the PA1 report, the Pre-Defense 1 report and the YouTrack evidence.

   > its team work

   > there u can find all information

3. Hours and slides. This was the answer to the proposed 32 hours of Mirasbek and the proposed division of the slides.

   > yes

4. Contributions and the national requirements. The tool divided the responsibilities in document M from the documented roles, and recorded the agreement of the supervisor. The last prompt was the answer to the question whether she agreed with the national requirements section.

   > u have information what we did before so just adoptize for this assignmnet

   > Supervisor says its ok , and divide by urself what we did according the information u have

   > My name is Mirasbek,Supervisor today

   > yes shes agreed

5. Design of the app. The Pre-Defense 1 report with the Figma prototype was attached. The tool redesigned the screens in `mobile/` ([pull request 1](https://github.com/mirasbek007/Roommmatch/pull/1)).

   > in this document we have prototype of app can u do it like this

6. Approval of the design. The second prompt was the answer to the question whether to merge the pull request and put the new screenshots in the report and the slides.

   > now its good

   > yes

7. Contributors. The tool added the Contributors section to the main README.

   > can u add to contributers too

8. Final check. The assignment was attached. The tool compared the submission with it and added the prompts of 26 December to this file.

   > so u covered al lthings that asked in this assignment ?

9. Table of contents. The tool added the contents and page numbers to the report.

   > can u add table of contents

10. Slides. The tool rebuilt the slides with key points and the design of the app, and moved the details to the speaker notes.

    > now give me presentation that will consider key points because it will be good rather explainig whole report to teacger

    > to simple design can use colours taht put app use

## Earlier on 25 December 2026: draft of documents A to I and the proof of concept

The prompts of this first draft were not kept in the repository, so they are not listed here. The results are in the first two commits of this repository.
