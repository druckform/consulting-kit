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
druck kit add git+https://github.com/druckform/consulting-kit#v1.1.0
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

### Supported versions of druckform

| druckform | Version of this kit |
|---|---|
| 0.8 | 1.0.0 or later |
| 0.9 | 1.1.0 or later |

If druckform says that the kit doesn't support your version, run
`druck kit update @druckform/consulting-kit`, with `-g` if you added the kit that way.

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

You need Node 26 and Docker. To render with Tectonic instead, set `DRUCK_ENGINE=local`.

```sh
npm ci
npm test
npx druck kit check
npx druck kit pack --out dist/consulting-kit-1.1.0.tgz
```

`npm ci` also installs druckform. `druck kit check` renders `example.md`.

CI tests the kit with every version of druckform that `package.json` lists. If npm doesn't have a
version yet, CI builds it from druckform's `main`.

Releases: push a tag such as `v1.1.0` for a commit on `main`. It has to match the version in
`package.json`. `.github/workflows/release.yml` tests and packs the kit and publishes it to npm.

## License

MIT
