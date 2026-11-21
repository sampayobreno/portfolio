import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties, ReactNode } from "react";

import tokens from "../../tokens/tokens.json";

const meta: Meta = {
  title: "Foundations/Tokens",
  parameters: { layout: "padded" },
};
export default meta;

type Story = StoryObj;

const grid: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(168px, 1fr))",
  gap: "var(--space-3)",
};

const sectionTitle: CSSProperties = {
  fontFamily: "var(--font-family-display)",
  fontSize: "var(--font-size-xl)",
  lineHeight: "var(--font-line-height-xl)",
  fontWeight: "var(--font-weight-medium)",
  margin: "var(--space-6) 0 var(--space-3)",
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 style={sectionTitle}>{title}</h2>
      {children}
    </section>
  );
}

function Swatch({ name, varName }: { name: string; varName: string }) {
  return (
    <div
      style={{
        background: "var(--color-surface-raised)",
        border: "var(--border-width-thin) solid var(--color-border-subtle)",
        borderRadius: "var(--radius-md)",
        overflow: "hidden",
      }}
    >
      <div style={{ height: 48, background: `var(${varName})`, borderBottom: "var(--border-width-thin) solid var(--color-border-subtle)" }} />
      <div style={{ padding: "var(--space-2) var(--space-3)", fontSize: "var(--font-size-xs)", lineHeight: "var(--font-line-height-xs)" }}>
        <div style={{ color: "var(--color-text-primary)", fontWeight: "var(--font-weight-medium)" }}>{name}</div>
        <code style={{ color: "var(--color-text-secondary)", fontFamily: "var(--font-family-mono)" }}>{varName}</code>
      </div>
    </div>
  );
}

function flatNames(tree: Record<string, unknown>, prefix: string[] = []): string[][] {
  return Object.entries(tree).flatMap(([key, value]) => {
    if (key.startsWith("$")) return [];
    if (typeof value === "object" && value !== null && "$value" in value) return [[...prefix, key]];
    return flatNames(value as Record<string, unknown>, [...prefix, key]);
  });
}

export const SemanticColors: Story = {
  render: () => (
    <div>
      <p style={{ color: "var(--color-text-secondary)", maxWidth: "62ch" }}>
        Semantic colour tokens. Switch Theme and Density in the toolbar. Components read these variables only, never the primitive scales.
      </p>
      <Section title="Semantic colours">
        <div style={grid}>
          {flatNames(tokens.semantic.light.color).map((path) => (
            <Swatch key={path.join(".")} name={path.join("/")} varName={`--color-${path.join("-")}`} />
          ))}
        </div>
      </Section>
    </div>
  ),
};

export const Primitives: Story = {
  render: () => (
    <div>
      {Object.entries(tokens.primitive.color).map(([scale, steps]) => (
        <Section key={scale} title={`color/${scale}`}>
          <div style={grid}>
            {Object.keys(steps).map((step) => (
              <Swatch key={step} name={`${scale}/${step}`} varName={`--color-${scale}-${step}`} />
            ))}
          </div>
        </Section>
      ))}
    </div>
  ),
};

export const ScalesAndType: Story = {
  render: () => (
    <div>
      <Section title="Spacing">
        {Object.entries(tokens.primitive.space).map(([step, token]) => (
          <div key={step} style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", marginBottom: "var(--space-2)" }}>
            <code style={{ width: 96, fontFamily: "var(--font-family-mono)", fontSize: "var(--font-size-xs)" }}>--space-{step}</code>
            <div style={{ width: `var(--space-${step})`, height: 16, background: "var(--color-accent)", borderRadius: "var(--radius-sm)" }} />
            <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-sm)" }}>{token.$value}</span>
          </div>
        ))}
      </Section>
      <Section title="Type scale">
        {Object.keys(tokens.primitive.font.size).map((size) => (
          <div key={size} style={{ display: "flex", alignItems: "baseline", gap: "var(--space-4)", marginBottom: "var(--space-2)" }}>
            <code style={{ width: 96, fontFamily: "var(--font-family-mono)", fontSize: "var(--font-size-xs)" }}>{size}</code>
            <span style={{ fontSize: `var(--font-size-${size})`, lineHeight: `var(--font-line-height-${size})` }}>
              Handover received at 03:00
            </span>
          </div>
        ))}
      </Section>
      <Section title="Radius, border and shadow">
        <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)" }}>
          {["sm", "md", "lg"].map((r) => (
            <div key={r} style={{ width: 96, height: 64, background: "var(--color-surface-raised)", border: "var(--border-width-medium) solid var(--color-border-default)", borderRadius: `var(--radius-${r})`, display: "grid", placeItems: "center", fontSize: "var(--font-size-xs)" }}>
              radius-{r}
            </div>
          ))}
          {[1, 2, 3].map((s) => (
            <div key={s} style={{ width: 96, height: 64, background: "var(--color-surface-raised)", borderRadius: "var(--radius-md)", boxShadow: `var(--shadow-${s})`, display: "grid", placeItems: "center", fontSize: "var(--font-size-xs)" }}>
              shadow-{s}
            </div>
          ))}
        </div>
      </Section>
      <Section title="Density">
        <div style={{ display: "flex", gap: "var(--density-gap)", alignItems: "center" }}>
          <div style={{ height: "var(--density-control-height)", padding: "0 var(--density-padding-inline)", display: "grid", placeItems: "center", background: "var(--color-accent-subtle)", color: "var(--color-text-accent)", border: "var(--border-width-thin) solid var(--color-border-default)", borderRadius: "var(--radius-md)" }}>
            control-height
          </div>
          <span style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-sm)" }}>Follows the Density toolbar switch.</span>
        </div>
      </Section>
    </div>
  ),
};
