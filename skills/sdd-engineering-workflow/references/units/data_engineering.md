# Data engineering USTs
Profile: data_engineer. Tier small unless marked. Database work inside a pipeline uses the `db.*` types.

Every type runs on a local engine with synthetic fixture data and compares its output with an expected output. Shared compute, shared storage, and full backfills are operations to report, never to run.

## Types
### de.extract
- **Delivers**: one extraction stage, from one source into bronze: full or incremental by watermark, late data handled, schema captured, ingestion metadata added (source, load time, batch ID).
- **Fakes**: the source as fixture files, a local database, or a stub API.
- **Done when**: two runs for one interval give the same bronze data; the watermark advances; schema drift fails or quarantines, as the brief says.
- **Verify**: run one interval on fixtures; inspect the bronze rows and metadata.
- **Docs**: a docstring with source, mode, watermark, and schedule.

### de.transform
- **Delivers**: one transformation, bronze to silver or silver to gold: types, deduplication, conformed keys, masking per the data policy, business rules.
- **Fakes**: input fixtures and the expected output.
- **Done when**: the output equals the expected output; rerunning gives the same output; the dataset's quality checks pass.
- **Verify**: run it on the fixtures; diff with the expected output.
- **Docs**: a docstring with input, output, grain, and rules.

### de.load
- **Delivers**: one load stage into a target (warehouse table, serving database, file export): merge by key or partition overwrite, as the brief says.
- **Fakes**: a local target.
- **Done when**: rerunning creates no duplicates; a failure mid-load leaves the target consistent.
- **Verify**: load the fixtures twice; compare row counts and keys.
- **Docs**: a docstring with target, key, and write mode.

### de.pipeline
- **Delivers**: orchestration of existing stages: dependencies, schedule, retries, catch-up and backfill settings, alerts.
- **Fakes**: the stages stubbed.
- **Done when**: the pipeline definition loads without error; a test checks the dependency order; one local run of one interval succeeds with the stubs.
- **Verify**: run one interval locally; read the task order in the log.
- **Docs**: a docstring with schedule, stages, and owner.

### de.quality
- **Delivers**: the quality checks for one dataset: schema, not-null, uniqueness, referential integrity, accepted values, freshness, volume; each hard (fails the run) or soft (warns).
- **Fakes**: one fixture built to break each check, and one clean fixture.
- **Done when**: each check fails on its breaking fixture and passes on the clean one.
- **Verify**: run the checks on both fixtures.
- **Docs**: the check list, with severity, beside the dataset.

### de.semantic
- **Delivers**: one semantic model unit: a fact table at a stated grain, a dimension with its slowly changing dimension type, or a set of measures, each with its business definition.
- **Fakes**: fixtures with the expected measure values.
- **Done when**: no duplicates at the grain; measures equal the expected values; a type 2 dimension keeps history across a change.
- **Verify**: query the measures on the fixtures; compare with the expected values.
- **Docs**: grain, keys, and measure definitions in the model. Tier medium.

### de.metadata
- **Delivers**: catalog entries for one dataset, as files in the repository: owner, description, tier, column descriptions, personal-data tags, glossary terms, lineage.
- **Fakes**: none; a catalog API call only when the brief allows it.
- **Done when**: the files pass the catalog's schema check; every column is described; every personal-data column is tagged; lineage names each upstream dataset.
- **Verify**: read the entry and its lineage.
- **Docs**: the entry is the doc.
