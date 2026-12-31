import { readFile } from "node:fs/promises";
import path from "node:path";
import { type RenderCtx, sanitizeLabelId } from "@druckform/core";
import { describe, expect, it } from "vitest";
import { meta, render, schema } from "../components/finding.ts";

const dir = path.resolve(import.meta.dirname, "../components");

// The two RenderCtx members finding uses; the rest are never read.
function fakeCtx(over: Partial<RenderCtx> = {}): RenderCtx {
  return {
    token: (name: string) => `\\druck${name.charAt(0).toUpperCase()}${name.slice(1)}`,
    label: (id: string) => sanitizeLabelId(id),
    ...over,
  } as RenderCtx;
}

/** Validate params the way druckform does before it calls render, then render. */
function renderFinding(
  params: Record<string, unknown>,
  opts: { children?: string; ctx?: Partial<RenderCtx> } = {},
): string {
  return String(render(schema.parse(params), opts.children ?? "", fakeCtx(opts.ctx)));
}

/**
 * Render a YAML component's `emits` with only `{{children}}` filled in, as
 * druckform's declarative components do for these parameterless parts.
 */
async function renderYamlPart(file: string, children: string): Promise<string> {
  const source = await readFile(path.join(dir, file), "utf8");
  const emits = source.match(/^emits: \|\n((?: {2}.*\n?)+)/m)?.[1];
  if (emits === undefined) throw new Error(`${file} has no emits block`);
  return emits.replace(/^ {2}/gm, "").replace(/\{\{\s*children\s*\}\}/g, children);
}

const base = { severity: "high", id: "F-01", title: "Secrets in CI logs" };

describe("finding", () => {
  it("renders id, severity label and title", () => {
    const out = renderFinding(base, { children: "body" });
    expect(out).toContain("F-01");
    expect(out).toContain("High");
    expect(out).toContain("Secrets in CI logs");
    expect(out).toContain("body");
  });

  // Each severity must reach a DISTINCT token. callout once mapped every
  // variant except one to the same colour, so `danger` rendered as `info`.
  it.each([
    ["critical", "\\druckSeverityCritical"],
    ["high", "\\druckSeverityHigh"],
    ["medium", "\\druckSeverityMedium"],
    ["low", "\\druckSeverityLow"],
  ])("severity %s uses %s", (severity, token) => {
    const out = renderFinding({ ...base, severity });
    expect(out).toContain(token);
  });

  it("declares every severity token it uses", () => {
    expect(meta.requiredTokens).toEqual([
      "severityCritical",
      "severityHigh",
      "severityMedium",
      "severityLow",
    ]);
  });

  it("rejects an unknown severity", () => {
    expect(() => renderFinding({ ...base, severity: "showstopper" })).toThrow();
  });

  it("escapes id and title", () => {
    const out = renderFinding({ ...base, id: "F&1", title: "100% of tokens" });
    expect(out).toContain("F\\&1");
    expect(out).toContain("100\\% of tokens");
  });

  it("writes exactly one index entry, protected for the aux file", () => {
    const out = renderFinding(base);
    expect(out.match(/\\addcontentsline\{fnd\}\{finding\}/g) ?? []).toHaveLength(1);
    expect(out).toContain("\\protect\\findingentry");
  });

  // The figure/ref bug: one side emitted the id raw while the other received it
  // escaped, so the label and the reference disagreed and the PDF said "??".
  // druckform's ref emits \ref{<kind>:<sanitizeLabelId(children)>}; the
  // reference below is built the same way.
  it("produces a label byte-identical to what ref{kind=finding} references", () => {
    const out = renderFinding(
      { ...base, id: "acme_prod_2026" },
      { ctx: { label: (id) => `finding:${sanitizeLabelId(id)}` } },
    );
    const ref = `\\ref{finding:${sanitizeLabelId("acme_prod_2026")}}`;
    const label = out.match(/\\label\{(finding:[^}]*)\}/)?.[1];
    const target = ref.match(/\\ref\{(finding:[^}]*)\}/)?.[1];
    expect(label).toBeDefined();
    expect(target).toBe(label);
  });

  // A finding's id IS its display name (unlike figure's auto-numbering), so
  // :ref[F-01]{kind=finding} must print "F-01", not a page number: the
  // current label is set from the id, never from \thepage.
  it("sets the current label to the finding's own id, not the page", () => {
    const out = renderFinding(base);
    expect(out).toContain("\\druckcurrentfindinglabel{F-01}");
    expect(out).not.toContain("\\thepage");
  });
});

describe("finding sub-components", () => {
  it.each([
    ["impact.component.yaml", "Impact"],
    ["evidence.component.yaml", "Evidence"],
    ["recommendation.component.yaml", "Recommendation"],
  ])("%s renders its label and children", async (file, label) => {
    const out = await renderYamlPart(file, "the body");
    expect(out).toContain(label);
    expect(out).toContain("the body");
  });

  // Containment is NOT enforced by the engine, so each part must render sanely
  // on its own rather than assuming a :::finding wrapper.
  it("renders standalone without a parent finding", async () => {
    const out = await renderYamlPart("impact.component.yaml", "x");
    expect(out.trim().length).toBeGreaterThan(0);
    expect(out).not.toContain("undefined");
  });
});
