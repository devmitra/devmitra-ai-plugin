# QA USTs
Profile: qa_automation_engineer. Tier small unless marked. QA USTs never change product code. A failure that points to the product becomes a defect report.

## Types
### qa.cases
- **Delivers**: test cases for one feature or flow, from its acceptance criteria. Use equivalence classes, boundaries, state transitions, decision tables, and negative and accessibility cases. Each case gives: ID, criterion, preconditions, synthetic data, steps, one expected result, priority, and whether it will be automated.
- **Fakes**: none; no code.
- **Done when**: every acceptance criterion has at least one case; every case has one expected result; there are no duplicate cases.
- **Verify**: read the criterion → cases table.
- **Docs**: the case table is the doc.

### qa.framework
- **Delivers**: one unit of the automation system: a page or screen object, a fixture or test-data factory, an API helper, a custom assertion, a reporter, or environment configuration.
- **Fakes**: the app running locally against fakes, or a mock server.
- **Done when**: a self-test uses the unit and passes; page objects hold no assertions or test logic; selectors use test IDs or accessible roles.
- **Verify**: run the self-test.
- **Docs**: a doc comment with the unit's methods and an example.

### qa.spec
- **Delivers**: automated tests for one flow (end-to-end, API, accessibility, or visual), using existing framework units. Each test is independent, sets up and removes its own data, and uses no fixed waits.
- **Fakes**: seeded or faked backends.
- **Done when**: the tests pass three runs in a row; each one fails when its feature is broken, shown against a broken fake or a reverted change.
- **Verify**: run the spec; read its report, screenshots, or video.
- **Docs**: test names that read as the case IDs and their titles.

### qa.run
- **Delivers**: one execution of a suite on the browsers or devices the brief lists. It collects evidence (report, screenshots, video, logs), sorts each failure as a product defect, a test defect, or an environment problem, and writes a defect report for each product defect. It changes no code.
- **Fakes**: none beyond the suite's own; only seeded data.
- **Done when**: every case in scope has a result on every target; every failure is sorted, with its evidence.
- **Verify**: open the report and the defect list.
- **Docs**: the run report.
