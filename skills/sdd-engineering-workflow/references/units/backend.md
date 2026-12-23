# Backend USTs
Profile: backend_developer. Tier small unless marked. Every UST follows the pattern in the architecture document and never changes it. An event or message schema is never changed in place: a new version, with its upcaster, is its own UST.

## One UST per pattern
| Pattern | One UST builds | Type |
|---|---|---|
| Layered (N-tier) and repository | one endpoint, one service, or one repository | `be.endpoint`, `be.service`, `be.repository` |
| Hexagonal (ports and adapters) | one use case, or one adapter for a port | `be.service`, `be.repository`, `be.integration` |
| CQRS | one command handler or one query handler; each read model's projection is its own UST | `be.service`, `be.projection` |
| Event sourcing | one aggregate's decisions for its commands; one projection | `be.aggregate`, `be.projection` |
| Saga / durable workflow | the workflow definition with its steps stubbed, or one step with its compensation | `be.workflow` |
| Event-driven with outbox | one producer (state change plus outbox row), or one consumer | `be.service`, `be.handler` |

## Types
### be.endpoint
- **Delivers**: one REST endpoint or gRPC method: route, input validation, permission check, one service call, response and error mapping.
- **Fakes**: the service, mocked in unit tests; a local database or container in the integration test.
- **Done when**: a contract test shows requests and responses match **Contracts**; a test for each status or error code named; a denied-permission test.
- **Verify**: start the service locally with seed data; send the brief's example requests; compare the responses.
- **Docs**: the API document entry, with an example.

### be.middleware
- **Delivers**: one middleware or interceptor (authentication, correlation ID, rate limit, error mapping, logging), with its position in the chain.
- **Fakes**: a dummy route or handler.
- **Done when**: tests for pass, block, and error paths; no handler changed.
- **Verify**: call the dummy route with and without the triggering input.
- **Docs**: doc comment with its order and configuration.

### be.service
- **Delivers**: one use case, command handler, query handler, or domain rule, with the transaction boundary the brief gives.
- **Fakes**: repositories and clients as interfaces with in-memory fakes.
- **Done when**: a unit test for each rule and each error the brief names.
- **Verify**: run the tests.
- **Docs**: doc comment with its rules and errors.

### be.aggregate
- **Delivers**: one event-sourced aggregate: given past events and a command, it returns new events or an error; state is rebuilt from events.
- **Fakes**: an in-memory event store.
- **Done when**: a given-when-then test for each command and each invariant; replaying the events rebuilds the same state.
- **Verify**: run the tests.
- **Docs**: a command → events table in the doc comment. Tier medium.

### be.projection
- **Delivers**: one read model built from events, idempotent, applied in stream order, and rebuildable from the start.
- **Fakes**: event fixtures; a local database.
- **Done when**: replaying twice gives the same read model; duplicate and out-of-order events are handled as the brief says.
- **Verify**: replay the fixture stream, then query the read model.
- **Docs**: doc comment with its events and table.

### be.repository
- **Delivers**: persistence for one aggregate or table, with parameterised queries.
- **Fakes**: a local database container with the migrations applied.
- **Done when**: every method is tested against the local database, including not-found and conflict cases.
- **Verify**: run the integration tests.
- **Docs**: doc comment per method.

### be.handler
- **Delivers**: one event or message consumer: idempotent by a deduplication key, with the retry policy and dead-letter queue the brief gives.
- **Fakes**: an in-memory or local broker; message fixtures.
- **Done when**: a duplicate message has one effect; a poison message goes to the dead-letter queue; a failure is retried as configured.
- **Verify**: publish a fixture to the local broker and check its effect.
- **Docs**: doc comment with the topic, key, and schema version.

### be.integration
- **Delivers**: one outbound adapter to an external system: timeouts, retries for idempotent calls only, error mapping, credentials from configuration.
- **Fakes**: a stub server built from the external contract, with synthetic responses.
- **Done when**: a test for each external error and timeout; no real external call.
- **Verify**: run the tests against the stub.
- **Docs**: doc comment with the external calls and error mapping.

### be.workflow
- **Delivers**: a saga or durable workflow definition (steps, order, timeouts, compensations) with its steps stubbed, or one step with its compensation. Workflow code is deterministic: clocks, random values, and I/O happen only in steps.
- **Fakes**: the workflow engine's test environment or an in-memory runner; stubbed steps.
- **Done when**: the happy path passes; a failure at each step runs the compensations in reverse; a resumed run continues from the last completed step.
- **Verify**: run the tests.
- **Docs**: the step and compensation table in the doc comment. Tier medium.

### be.job
- **Delivers**: one job or scheduled job: idempotent, locked against overlapping runs, scheduled in UTC, working in batches with progress logs.
- **Fakes**: a local database with seed data; a fixed clock.
- **Done when**: running twice gives the same result; an overlapping run is blocked.
- **Verify**: run it once locally on seed data and read its log.
- **Docs**: doc comment with schedule, lock, and batch size.

### be.script
- **Delivers**: one task-specific script (data fix, export, admin task). Dry run by default; changes only with an explicit apply flag; prints affected counts; idempotent; refuses a non-local target.
- **Fakes**: a local database with seed data.
- **Done when**: dry run and apply are tested on seed data; running apply twice changes nothing the second time.
- **Verify**: run the dry run; compare the counts with the brief.
- **Revert**: a reverse mode, or a backup step, as the brief says.
- **Docs**: a usage header and `--help`.
