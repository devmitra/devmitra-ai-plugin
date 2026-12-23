# Sub-agent profiles and unit catalogs

The lead's index for choosing who builds a work item ([`../orchestration.md`](../orchestration.md)). A helper never gets this file: it gets [`base.md`](base.md), one profile, the stack sections it uses, one unit-type section, and its brief.

## Profiles
| Profile | Takes a work item that… | Tier (default → `medium` when) | Unit types | Stack ids |
|---|---|---|---|---|
| [frontend_developer](frontend_developer.md) | builds or changes a screen, component, view model, or client-side flow (web, iOS, Android, React Native) | small → a new state or navigation structure | `fe.*` | `react`, `vue`, `angular`, `ios`, `android`, `react-native` |
| [backend_developer](backend_developer.md) | builds or changes a service or domain rule, an endpoint, gRPC method, event handler, integration, job, or the SQL behind them | small → concurrency, cross-service transactions, a protocol to design | `be.*`; `db.dml`, `db.query`, `db.tx` for its own service | `node`, `python`, `java`, `dotnet` |
| [database_developer](database_developer.md) | designs or changes a schema, migration, query, procedure, trigger, or database setting | small; medium for design | `db.*` | `postgresql`, `mysql`, `sqlserver`, `oracle`, `sqlite` |
| [data_engineer](data_engineer.md) | builds or changes an ingestion step, transform, pipeline, lake or lakehouse layer, or semantic model | small; medium for architecture or semantic models | `de.*`, `db.*` | `airflow`, `spark`, `pandas`, `databricks`, `fabric`, `snowflake`, `openmetadata`, plus the database ids |
| [qa_automation_engineer](qa_automation_engineer.md) | writes or runs automated end-to-end, API, or accessibility tests for web or mobile | small → test architecture for a whole app | `qa.*` | `web` (also `react`, `vue`, `angular`), `ios`, `android`, `react-native` |
| [devops_engineer](devops_engineer.md) | writes CI pipelines, container files, local run scripts, or infrastructure code, never applying them | small → a multi-environment pipeline design | `ops.*` | `github-actions`, `gitlab-ci`, `azure-pipelines`, `jenkins`, `docker`, `terraform`, `bicep`, `cloudformation`, `pulumi`, `kubernetes` |
| [ai_engineer](ai_engineer.md) | builds a feature that calls a language model: prompts, structured output, tool calls, retrieval, evaluations | medium; small for one prompt or tool to a given design | `none` (the brief carries the checks) | none; the model and provider come from the brief |

Tiers: `small`, `medium`, `large`, by the model sizes your environment offers. No profile needs `large`.

## Unit catalogs
Each unit type is a `### {type}` section with the lines **Delivers**, **Fakes**, **Done when**, **Verify**, **Docs**, and **Revert** where it is more than reverting the change set. A catalog's opening lines apply to all its types.

| Prefix | Catalog |
|---|---|
| `fe.` | [frontend.md](../units/frontend.md) — also which unit is one work item in each frontend pattern |
| `be.` | [backend.md](../units/backend.md) — also which unit is one work item in each backend pattern |
| `db.` | [database.md](../units/database.md) |
| `de.` | [data_engineering.md](../units/data_engineering.md) |
| `ops.` | [devops.md](../units/devops.md) |
| `qa.` | [qa.md](../units/qa.md) |

## Composition
- A profile's frontmatter `extends` lists the files composed before it, in order; `base.md` comes first. In an entry, `#ids` keeps only those stack sections of that file, and `!ids` drops those `### {id}` sections wherever they are (`data_engineer` takes `backend_developer.md#python!rest+grpc`).
- Everything specific to one stack is a `### {id}` section under the profile's `## Stacks`; a heading may give several ids (`### web · react · vue · angular`).
- A composed profile keeps only the stack sections the work item uses. An inherited file loses its **Takes** line, and its `## Stacks` section when none matches.
- The unit type's section goes last, after its catalog's opening lines.
- By hand: copy the files in that order, keeping only the matching sections. With a shell: `node <skill-dir>/scripts/compose_profile.js --profile {profile} --stack {id,…} --unit {type} [--out {file}]`; `--list` prints every profile's ids. An id that matches nothing is an error that lists the ids available; with no `--stack`, every stack section is kept.
