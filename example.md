---
title: Consulting kit example
template: base
use: [consulting]
---

:::exec-summary
The engagement identified three issues, one of them high severity.
:::

::findings-summary

# Findings

:::finding{severity="high" id="F-01" title="Secrets recoverable from CI logs"}
:::impact
Credentials are recoverable by anyone with read access.
:::
:::

:::impact
Credentials are recoverable by anyone with read access.
:::

:::evidence
- `.github/workflows/deploy.yml:42` echoes `$DEPLOY_TOKEN`
:::

:::recommendation
Mask the variable in CI and rotate the token.
:::

::appendix

# Method
