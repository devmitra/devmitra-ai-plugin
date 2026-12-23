# Define unit sub-task references (request, proofread)

I want to define a unit of sub-task (UST) for each kind of sub-task. Create draft references first; we will integrate them with the main SDD skill later.

## General definition of a unit sub-task
- The task has complete specifications.
- A sub-agent can complete it with the specifications and minimal context.
- It can be tested independently, with fake data and integration interfaces.
- It can be reverted easily.
- A human can validate and verify it in isolation.
- The developed unit is documented.

## Sub-tasks by system

### Frontend sub-tasks
- A single implementation unit within a design pattern, such as MVC, MVVM, finite state machines and statecharts, MVI / unidirectional data flow, Clean / Hexagonal frontend architecture, Feature-Sliced Design (FSD), server-state / cache-first synchronization, or compound components and headless logic.
- Examples: a complete view, a reusable component, a form.
- Testable with fake data and integrations.
- Suitable for a frontend developer.

### Backend sub-tasks
- A single implementation unit within a design pattern, such as sagas and durable workflows, CQRS and event sourcing, or layered (N-tier) with repositories.
- Examples: a REST API endpoint, middleware, an event handler, a data integration, a job or cron job, a task-specific script.
- Testable in isolation.
- The user can validate it.

### Database development sub-tasks
- Creating and modifying schemas, tables, columns, stored procedures, stored functions, and triggers (DDL).
- Creating and modifying SQL data changes (DML).
- Writing SQL queries (DQL).
- Writing transactions (TCL).
- Writing database administration scripts.
- Designing and creating an ERD.
- Writing database migrations.
- Suitable for both backend developers and data engineers.

### Data engineering sub-tasks
- Creating and modifying data pipeline stages:
  - extraction stages;
  - transformation stages;
  - load stages.
- Developing semantic models.
- Creating metadata.

### DevOps sub-tasks
- Creating, modifying, and testing local stack setup scripts (Bash, Make, PowerShell, cmd).
- Creating, modifying, and testing Dockerfiles and Docker Compose files.
- Creating, modifying, and testing infrastructure as code (IaC) for remote cloud resources.
- Creating, modifying, and testing Kubernetes / OpenShift YAML or JSON configuration for items such as Deployment, StatefulSet, PVC, Job, CronJob, Pod, Service, Ingress, Route, BuildConfig, DeploymentConfig, NetworkPolicy, Role, and RoleBinding.

### QA sub-tasks
- Writing test cases.
- Developing units of the test automation system.
- Running tests in a browser or on a device.

## Your task
- Proofread the prompt and fix its grammatical errors.
- Build a reference for each kind of sub-task.
- Keep the references compact and token-efficient for building an agent's context.
- Do not modify the original SDD skill; create draft references only.

## Stop
Stop after generating the references.
