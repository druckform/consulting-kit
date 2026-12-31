# @druckform/consulting-kit

A [druckform](https://github.com/druckform/druckform) kit for consulting deliverables: audit
findings with a severity, their impact, evidence and recommendation, a generated findings index,
an executive summary and lettered appendices.

## Install

In a project (lists the kit in its `druckform.yaml`):

```sh
druck kit add @druckform/consulting-kit
```

For all your documents:

```sh
druck kit add -g @druckform/consulting-kit
```

Straight from git, at a tag:

```sh
druck kit add git+https://github.com/druckform/consulting-kit#v1.0.0
```

Then add the kit to a document's frontmatter. It works with any template:

```markdown
---
title: Security review
template: base
use: [consulting]
---
```

`example.md` in this repo uses every component.

## `finding` is code

`finding` is a code component (`components/finding.ts`). druckform runs code components locally
only on Node 26 or later. On older Node, render with `--engine docker`:

```sh
druck render report.md --engine docker
```

The other components are YAML and run anywhere. The kit asks for no permissions.

## Components

### finding

An audit finding: severity (`critical`, `high`, `medium`, `low`), an id you assign (for example
`F-01`) and a title. It holds `impact`, `evidence` and `recommendation`. Refer to it with
`:ref[F-01]{kind=finding}`, which prints the id.

```
:::finding{severity="high" id="F-01" title="Secrets recoverable from CI logs"}
:::impact
Credentials are recoverable by anyone with read access.
:::
:::
```

The severity colours come from the tokens `severityCritical`, `severityHigh`, `severityMedium` and
`severityLow`. The kit sets defaults; a template's style or `--style` can override them.

### impact

```
:::impact
Credentials are recoverable by anyone with read access.
:::
```

### evidence

```
:::evidence
- `.github/workflows/deploy.yml:42` echoes `$DEPLOY_TOKEN`
:::
```

### recommendation

```
:::recommendation
Mask the variable in CI and rotate the token.
:::
```

`impact`, `evidence` and `recommendation` belong inside a `finding`, but render on their own too.

### findings-summary

A generated index of every finding in the document, with page numbers.

```
::findings-summary
```

### exec-summary

A headed, full-width executive summary. `title` (default "Executive Summary") and `accent` (a
colour token, default `accent`) are optional.

```
:::exec-summary
The engagement identified three issues, one of them high severity.
:::
```

### appendix

Switches the headings that follow to lettered appendix sections.

```
::appendix
```

Run `druck components --template base --use consulting --json` for the exact parameters of the
version you have installed.

## Development

```sh
npm install
npx vitest run
druck kit check
druck kit pack --out dist/consulting-kit-1.0.0.tgz
```

`druck kit check` renders `example.md`. On Node below 26 it renders in Docker, which works with a
released druckform, whose Docker image matches its CLI; with a build of druckform's development
branch the image is older than the CLI, so use Node 26 there.

For now the dev dependency `@druckform/core` points at `vendor/druckform-core-0.7.0.tgz`, a packed
build of druckform's `kits` branch (`pnpm pack --pack-destination <this repo>/vendor` in
druckform's `packages/druckform`). `vendor/` is not committed. This is temporary: once druckform
0.8 is on npm, the dev dependency becomes `@druckform/core@0.8`. CI does not depend on it: a job
with `source: npm` drops it and installs the minor it tests.

Releases: push a `v*` tag; `.github/workflows/release.yml` packs the kit and publishes it to npm.

## License

MIT
