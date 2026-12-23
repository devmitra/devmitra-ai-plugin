# DevOps USTs
Profile: devops_engineer. Tier small unless marked. A UST writes and tests files; it never applies, deploys, publishes, or destroys anything outside the local machine. Each of those is an operation to report.

Every type is tested locally: static checks for its language, then a run in a clean temporary directory, container, or local cluster. A check the machine cannot run (for example a Windows script on macOS) is reported as not verified, never as passed.

## Types
### ops.local
- **Delivers**: one local stack script or target (Bash, Make, PowerShell, cmd): setup, dev, test, up, down, seed, or clean. Idempotent; fails fast with a clear message; reports a missing prerequisite instead of installing it; reads settings from an example environment file, never a secret.
- **Fakes**: a clean temporary directory or container.
- **Done when**: static analysis for the script language passes; running it twice in a clean place gives the same state; `down` or `clean` removes what `up` or `setup` created.
- **Verify**: run setup, up, then down; each prints its expected result.
- **Docs**: a usage header and a help target.

### ops.container
- **Delivers**: one Dockerfile or compose file. Dockerfile: multi-stage, non-root user, base image as the brief gives it (never an invented tag), health check, no secret in any layer, an ignore file. Compose: services, health checks, start order by health, named volumes, environment from a file.
- **Fakes**: local images of the dependencies, or stubs.
- **Done when**: the image builds; the container starts and its health check passes; every compose service becomes healthy; tearing down with volumes leaves nothing behind.
- **Verify**: build, start, check health, tear down.
- **Docs**: a header comment with build arguments, ports, and volumes.

### ops.iac
- **Delivers**: infrastructure code for one module of the remote stack (network, storage, database, identity, compute): inputs, outputs, tags, least privilege, encryption, no hard-coded account or resource IDs.
- **Fakes**: the tool's mocked providers or test framework; a plan against a sandbox only when the brief gives read-only access to one.
- **Done when**: format, validate, and a static security scan pass; module tests pass; any plan shows only the resources the brief lists.
- **Verify**: read the validate output and, when allowed, the plan summary.
- **Revert**: remove the module from the change set; destroying real resources is an operation.
- **Docs**: a module README or header with inputs and outputs. Tier medium.

### ops.k8s
- **Delivers**: Kubernetes or OpenShift manifests (YAML or JSON) for one workload or one concern:
  - workload: Deployment, StatefulSet, Job, CronJob, Pod;
  - storage: PersistentVolumeClaim;
  - network: Service, Ingress, Route, NetworkPolicy;
  - access: ServiceAccount, Role, RoleBinding;
  - OpenShift build and deploy: BuildConfig; DeploymentConfig only when the brief asks for it, since it is deprecated.

  Rules: resource requests and limits, readiness and liveness probes, a non-root security context, a read-only root filesystem where possible, labels, no `latest` image tag, namespace set by the overlay.
- **Fakes**: a local cluster, only when the brief allows one.
- **Done when**: the manifests render (overlay or chart) and validate against the cluster version in the brief; policy checks pass; on a local cluster, pods become ready, and a NetworkPolicy blocks a call it should deny.
- **Verify**: read the rendered output and, when a local cluster is used, its status.
- **Docs**: a comment on each manifest with its purpose and dependencies.

### ops.ci
- **Delivers**: one pipeline or job. It calls the repository's own command entry points, caches dependencies, uses least-privilege tokens, and writes no secret to logs.
- **Fakes**: a local runner, when the platform has one.
- **Done when**: the pipeline file passes its linter; a local run passes, or the job is reported as not verified.
- **Verify**: read the lint output and the local run log.
- **Docs**: a comment on each job with its trigger and outputs.
