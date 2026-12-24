# Evals

One eval set per skill, under `evals/{skill_name}/`, for `claude plugin eval`. The runner finds every case below `evals/`. A case is a folder with a `case.yaml` (budget, tools, and the `scaffold.sh` that stages its workspace), a `prompt.md` (the human's message), and a `graders/` folder with one Markdown file per check. Shared fixtures live in the set's `_fixtures/`. Each case is tagged with its skill's name, so `--tag {skill_name}` runs one set. Results go to `evals/results/`, which git ignores.

| Set | Cases | How to run |
|---|---|---|
| [`sdd-engineering-workflow`](sdd-engineering-workflow/README.md) | 13 | see its README |
| [`review-dashboard`](review-dashboard/README.md) | 4 | see its README |
