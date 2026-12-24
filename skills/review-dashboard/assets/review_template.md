{{#sdd}}
---
type: Task Review
title: "Review: {{raw_title}}"
description: Files changed by this task and how to verify each one.
status: {{doc_status}}
generated: { by: {{actor}}, at: {{generated_at}} }
---
{{/sdd}}
# Review: {{title}}

Revision {{revision}} · updated {{updated}} · {{compared}} · {{files_label}} · {{untested}} without a test

{{#pull_request}}
**Pull request**: {{pr}} into {{pr_base}}

{{/pull_request}}
{{#workflow}}
**Workflow**: {{phase}}{{#next}} · next: {{next}}{{/next}}  
{{gates}} ([status](status.md))

{{/workflow}}
{{#warned}}
{{#warnings}}
> {{warning}}
{{/warnings}}

{{/warned}}
{{#groups}}
## {{label}}

{{#entries}}
### {{link}} ({{state}})
- **Priority**: {{priority}} ({{priority_reason}})
{{#last_changed}}
- **Last changed**: {{last_changed}}
{{/last_changed}}
- **Summary**: {{summary}}
{{#plan_item}}
- **Plan item**: {{plan_item}}
{{/plan_item}}
{{#no_test}}
- **Test file**: No test found
{{/no_test}}
{{#tests}}
{{#is_test}}
- **Test file**: {{link}} ({{state}})
- **Run only this test** from {{where}}:{{#setup}} {{setup}}{{/setup}}
{{/is_test}}
{{^is_test}}
- **Check** from {{where}}:{{#setup}} {{setup}}{{/setup}}
{{/is_test}}

{{command}}

- **{{#is_test}}Test result{{/is_test}}{{^is_test}}Check result{{/is_test}}**: {{result}}{{#reason}} ({{reason}}){{/reason}}
{{/tests}}
{{#has_verify}}
- **Verify by hand**:
{{#verify}}
  {{n}}. {{step}}
{{/verify}}
- **Expected**: {{expected}}
{{/has_verify}}

{{/entries}}
{{#others_label}}
### Files without tests
{{/others_label}}
{{#others}}
- {{link}} ({{state}}): {{summary}}
{{#tests}}
  - Check from {{where}}; result: {{result}}{{#reason}} ({{reason}}){{/reason}}

{{command}}

{{/tests}}
{{/others}}

{{/groups}}
{{#has_left_out}}
## Changed but not part of this task
{{#left_out}}
- {{path}}: {{reason}}
{{/left_out}}

{{/has_left_out}}
## Revision history
{{#history}}
- {{rev}}: {{change}}
{{/history}}

{{notes_heading}}

{{notes}}
