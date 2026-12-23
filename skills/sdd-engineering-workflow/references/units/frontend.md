# Frontend USTs
Profile: frontend_developer. Tier small unless marked. Every UST follows the pattern in the architecture document and never changes the pattern or its dependency direction.

## One UST per pattern
| Pattern | One UST builds | Type |
|---|---|---|
| MVC | one view with its controller, or one model | `fe.view`, `fe.logic` |
| MVVM | one view model, or one view bound to an existing view model | `fe.logic`, `fe.view` |
| State machine / statechart | one machine: states, events, guards, actions. Its view binding is another UST. | `fe.logic` |
| MVI / unidirectional data flow | one feature's state, intents, reducer, and effects | `fe.logic` |
| Clean / hexagonal | one use case, or one adapter for a port | `fe.logic`, `fe.data` |
| Feature-Sliced Design | one segment (`ui`, `model`, `api`) of one slice in one layer, importing only lower layers | `fe.view` or `fe.component`, `fe.logic`, `fe.data` |
| Server state / cache first | one query or mutation: cache key, staleness, invalidation, optimistic update with rollback | `fe.data` |
| Compound components / headless | one headless logic unit with its parts, and one styled binding | `fe.compound` |

## Types
### fe.component
- **Delivers**: one presentational component. Props in, events out; no data fetching. Every variant and state; design tokens only.
- **Fakes**: fixture props.
- **Done when**: a preview or story for each state and variant; interaction tests; accessibility check passes (labels, roles, focus, touch target).
- **Verify**: open the preview; each state renders; it works by keyboard or screen reader.
- **Docs**: props doc comment and the previews.

### fe.compound
- **Delivers**: headless logic (state, keyboard handling, accessibility attributes) with no markup, and compound parts sharing it through context.
- **Fakes**: fixture items.
- **Done when**: logic tests without rendering; the parts work in every arrangement the contract allows; roles and keys follow the widget's accessibility pattern.
- **Verify**: open the preview of the styled binding; operate it by keyboard.
- **Docs**: doc comment with the parts and an example.

### fe.logic
- **Delivers**: one view model, controller, store slice, reducer, state machine, or use case. No UI imports.
- **Fakes**: services as interfaces with mocks.
- **Done when**: a test for each transition, intent, or state in the contract, including loading and error; no import from the view layer.
- **Verify**: run the tests; read the state and transition list in the unit doc.
- **Docs**: doc comment with the state and transition list. Tier medium when the state structure is new.

### fe.view
- **Delivers**: one complete screen from the design, bound to existing logic by injection. States: loading, empty, error, content.
- **Fakes**: the logic or its services, mocked with fixtures.
- **Done when**: a preview for each state; accessibility audit passes; a UI test of the critical path when the plan names one.
- **Verify**: open the preview for each state; compare with the design.
- **Docs**: the previews and a one-line header comment.

### fe.form
- **Delivers**: one form: fields, schema validation mirroring the server rules in **Contracts**, field and form errors, and idle, submitting, success, and failure states. Input is kept on error.
- **Fakes**: a submit service that returns success, a validation error, and a network error.
- **Done when**: a test for each validation rule and each submit outcome; labels and error announcements are accessible.
- **Verify**: open the preview; submit once for each fake outcome.
- **Docs**: doc comment listing the fields and rules.

### fe.data
- **Delivers**: one API client call, adapter, or query or mutation hook. Typed to **Contracts**, mapping transfer objects to domain types and errors to domain errors, with the cache rules from the brief.
- **Fakes**: a mock server or fixtures built from the contract.
- **Done when**: tests for success, each error, cancellation, and cache invalidation or rollback; no UI.
- **Verify**: run the tests.
- **Docs**: doc comment with the cache key and invalidation rules.

### fe.integration
- **Delivers**: wiring of finished units into the app: routes, navigation, composition root, dependency injection, and a feature flag when the brief asks for one.
- **Fakes**: backend services may stay faked behind configuration.
- **Done when**: the app builds; a smoke test walks the flow; with the flag off, the old behaviour is unchanged.
- **Verify**: run the app locally against fakes and walk the flow.
- **Revert**: turn the flag off, or revert the change set.
- **Docs**: the feature's entry in the app's route or feature list.
