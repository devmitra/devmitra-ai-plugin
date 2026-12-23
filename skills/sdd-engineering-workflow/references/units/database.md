# Database USTs
Profile: database_developer. data_engineer can take every type (it extends database_developer). backend_developer can take `db.dml`, `db.query`, and `db.tx` when they serve its own service. Tier small unless marked.

Every type runs on a local, disposable database of the repository's engine and version, with migrations applied and synthetic seed data. Applying anything to a shared database is an operation to report, never to run.

## Types
### db.erd
- **Delivers**: an entity-relationship design: entities, attributes with types, keys, relationships with cardinality, and the normal form, with a reason for any denormalisation. As a Mermaid `erDiagram` plus a data dictionary table. No DDL.
- **Fakes**: none.
- **Done when**: every entity and relationship in the brief appears; every relationship has cardinality and a foreign key; every attribute has a type and nullability.
- **Verify**: read the diagram against the brief's entities.
- **Docs**: the diagram and dictionary are the doc. Tier medium.

### db.ddl
- **Delivers**: new or changed objects (schema, table, column, index, constraint, view) as one migration with up and down.
- **Fakes**: the local database.
- **Done when**: up, down, and up again succeed on seeded data; each constraint rejects a row that breaks it; names follow the repository.
- **Verify**: run the migration; describe the changed objects.
- **Docs**: a comment on each object, and the migration's header.

### db.migration
- **Delivers**: a change to populated structure in expand-and-contract steps: add, copy or backfill in batches, switch, remove. Each step works with the application version running before it.
- **Fakes**: the local database seeded at the volume the brief gives.
- **Done when**: up and down keep every row; each step leaves the schema usable by the previous application version; lock time is measured and reported.
- **Verify**: run each step on the seeded database; compare row counts before and after.
- **Revert**: the down step of each migration.
- **Docs**: the migration header, with the step order. Tier medium.

### db.routine
- **Delivers**: one stored procedure, function, or trigger, defined in a migration.
- **Fakes**: the local database.
- **Done when**: a test for each input class and each error; a trigger is tested for each event it fires on; no side effect outside **Contracts**.
- **Verify**: call it with the brief's example inputs; compare the results.
- **Docs**: a header comment with parameters, results, and errors.

### db.dml
- **Delivers**: one data change script (insert, update, delete, merge, seed, or reference data): parameterised, idempotent, in batches, printing affected counts, with a dry run that only counts.
- **Fakes**: the local database with seed data.
- **Done when**: dry run and run give the brief's counts; running twice changes nothing the second time.
- **Verify**: run the dry run; compare the counts.
- **Revert**: a paired reverse script, or a backup of the touched rows.
- **Docs**: a header with purpose, target, and expected counts.

### db.query
- **Delivers**: one query or view for a named need, with parameters.
- **Fakes**: seed data built for the query, with its expected result.
- **Done when**: the result on the seed equals the expected result; the query plan uses an index for each filter the brief lists.
- **Verify**: run the query on the seed; compare with the expected result file.
- **Docs**: a header comment with parameters and the plan's key line.

### db.tx
- **Delivers**: one transaction unit: its statements, isolation level, lock order, and retry on deadlock or serialization failure.
- **Fakes**: the local database; two concurrent sessions in the test.
- **Done when**: a concurrency test shows no lost update and the expected conflict behaviour; an error rolls back every change.
- **Verify**: run the concurrency test.
- **Docs**: a comment with the isolation level and lock order. Tier medium.

### db.admin
- **Delivers**: one administration script: roles and grants (least privilege, to roles only, no passwords), maintenance (statistics, index rebuild, vacuum), partitions, or settings. Idempotent.
- **Fakes**: the local database.
- **Done when**: it runs twice on the local database without error; a check query shows the expected state.
- **Verify**: run the check query.
- **Revert**: a paired undo script (revoke, drop, reset).
- **Docs**: a header with target, effect, and the check query.
