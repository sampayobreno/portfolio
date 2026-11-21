import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { axe } from "vitest-axe";

import { readCss, reducedMotionBlocks, reducedMotionDisables, withoutReducedMotion } from "../../../tests/css";
import { Button } from "../Button/Button";
import { DataTable } from "./DataTable";
import type { DataTableColumn } from "./DataTable";

interface Invoice {
  id: string;
  supplier: string;
  amount: number;
  due: string | null;
}

const rows: Invoice[] = [
  { id: "a", supplier: "Zeta Logistics", amount: 1200, due: "2026-12-01" },
  { id: "b", supplier: "Acme Foods", amount: 300, due: null },
  { id: "c", supplier: "Mercado Norte", amount: 2500, due: "2026-11-15" },
];

const columns: DataTableColumn<Invoice>[] = [
  { id: "supplier", header: "Supplier", cell: (r) => r.supplier, sortValue: (r) => r.supplier },
  { id: "amount", header: "Amount", cell: (r) => `EUR ${r.amount}`, sortValue: (r) => r.amount, align: "end" },
  { id: "due", header: "Due", cell: (r) => r.due ?? "No date", sortValue: (r) => r.due },
  { id: "note", header: "Note", cell: () => "n/a" },
];

const base = { columns, rows, getRowId: (r: Invoice) => r.id, getRowLabel: (r: Invoice) => r.supplier, "aria-label": "Invoices" };

const bodyRows = () => [...document.querySelectorAll<HTMLTableRowElement>("tbody > tr")];
const suppliers = () => bodyRows().map((row) => row.querySelector('[data-column="supplier"]')?.textContent ?? null);
const header = (name: string) => screen.getByRole("columnheader", { name });

describe("DataTable", () => {
  describe("structure", () => {
    it("renders a table with column headers and rows in the given order", () => {
      render(<DataTable {...base} />);
      expect(screen.getByRole("table", { name: "Invoices" })).toBeInTheDocument();
      expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual(["Supplier", "Amount", "Due", "Note"]);
      expect(suppliers()).toEqual(["Zeta Logistics", "Acme Foods", "Mercado Norte"]);
    });

    it("has no axe violations in the plain state", async () => {
      const { container } = render(<DataTable {...base} caption="Open invoices" />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it("shows a caption and the scroll wrapper is a keyboard-focusable named region", () => {
      render(<DataTable {...base} caption="Open invoices" />);
      expect(screen.getByRole("table", { name: "Invoices" })).toBeInTheDocument();
      expect(screen.getByText("Open invoices").tagName).toBe("CAPTION");
      expect(screen.getByRole("region", { name: "Invoices" })).toHaveAttribute("tabindex", "0");
    });

    it("applies density", () => {
      const { container } = render(<DataTable {...base} density="compact" />);
      expect(container.firstElementChild).toHaveAttribute("data-density", "compact");
    });
  });

  describe("sorting", () => {
    it("does not make columns sortable unless sortable is set", () => {
      render(<DataTable {...base} />);
      expect(screen.queryByRole("button", { name: /Supplier/ })).toBeNull();
    });

    it("only offers sorting on columns with a sortValue", () => {
      render(<DataTable {...base} sortable />);
      expect(screen.getByRole("button", { name: "Supplier" })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Note" })).toBeNull();
    });

    it("sorts ascending, then descending, then restores the original order, updating aria-sort", async () => {
      render(<DataTable {...base} sortable />);
      const button = screen.getByRole("button", { name: "Supplier" });

      expect(header("Supplier")).not.toHaveAttribute("aria-sort");

      await userEvent.click(button);
      expect(suppliers()).toEqual(["Acme Foods", "Mercado Norte", "Zeta Logistics"]);
      expect(header("Supplier")).toHaveAttribute("aria-sort", "ascending");

      await userEvent.click(button);
      expect(suppliers()).toEqual(["Zeta Logistics", "Mercado Norte", "Acme Foods"]);
      expect(header("Supplier")).toHaveAttribute("aria-sort", "descending");

      await userEvent.click(button);
      expect(suppliers()).toEqual(["Zeta Logistics", "Acme Foods", "Mercado Norte"]);
      expect(header("Supplier")).not.toHaveAttribute("aria-sort");
    });

    it("sorts numbers numerically and only one column carries aria-sort", async () => {
      render(<DataTable {...base} sortable />);
      await userEvent.click(screen.getByRole("button", { name: "Supplier" }));
      await userEvent.click(screen.getByRole("button", { name: "Amount" }));
      expect(suppliers()).toEqual(["Acme Foods", "Zeta Logistics", "Mercado Norte"]);
      expect(header("Amount")).toHaveAttribute("aria-sort", "ascending");
      expect(header("Supplier")).not.toHaveAttribute("aria-sort");
    });

    it("puts empty values last in either direction", async () => {
      render(<DataTable {...base} sortable />);
      const button = screen.getByRole("button", { name: "Due" });
      await userEvent.click(button);
      expect(suppliers()).toEqual(["Mercado Norte", "Zeta Logistics", "Acme Foods"]);
      await userEvent.click(button);
      expect(suppliers()).toEqual(["Zeta Logistics", "Mercado Norte", "Acme Foods"]);
    });

    it("supports a default sort and is axe-clean with sorting on", async () => {
      const { container } = render(<DataTable {...base} sortable defaultSort={{ columnId: "amount", direction: "descending" }} />);
      expect(suppliers()).toEqual(["Mercado Norte", "Zeta Logistics", "Acme Foods"]);
      expect(header("Amount")).toHaveAttribute("aria-sort", "descending");
      expect(await axe(container)).toHaveNoViolations();
    });

    it("announces the sort in a polite status", async () => {
      render(<DataTable {...base} sortable />);
      await userEvent.click(screen.getByRole("button", { name: "Supplier" }));
      expect(screen.getByRole("status")).toHaveTextContent("Sorted by Supplier, ascending");
    });

    it("can be sorted from the keyboard", async () => {
      render(<DataTable {...base} sortable />);
      screen.getByRole("button", { name: "Supplier" }).focus();
      await userEvent.keyboard("{Enter}");
      expect(header("Supplier")).toHaveAttribute("aria-sort", "ascending");
    });
  });

  describe("selection", () => {
    it("adds a checkbox per row and a header checkbox, each with a name", () => {
      render(<DataTable {...base} selectable />);
      expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: "Select Zeta Logistics" })).toBeInTheDocument();
      expect(screen.getAllByRole("checkbox")).toHaveLength(4);
    });

    it("selects a row, marks it, and reports the ids", async () => {
      const onSelectionChange = vi.fn();
      render(<DataTable {...base} selectable onSelectionChange={onSelectionChange} />);
      await userEvent.click(screen.getByRole("checkbox", { name: "Select Acme Foods" }));
      expect(screen.getByRole("checkbox", { name: "Select Acme Foods" })).toBeChecked();
      expect(onSelectionChange).toHaveBeenLastCalledWith(["b"]);
      expect(screen.getByText("Acme Foods").closest("tr")).toHaveAttribute("data-selected");
    });

    it("the header checkbox is indeterminate when some rows are selected", async () => {
      render(<DataTable {...base} selectable />);
      const all = screen.getByRole("checkbox", { name: "Select all rows" }) as HTMLInputElement;
      expect(all.indeterminate).toBe(false);
      await userEvent.click(screen.getByRole("checkbox", { name: "Select Acme Foods" }));
      expect(all.indeterminate).toBe(true);
      expect(all).toHaveAttribute("aria-checked", "mixed");
      expect(all).not.toBeChecked();
    });

    it("the header checkbox selects every row, then clears them", async () => {
      const onSelectionChange = vi.fn();
      render(<DataTable {...base} selectable onSelectionChange={onSelectionChange} />);
      const all = screen.getByRole("checkbox", { name: "Select all rows" });
      await userEvent.click(all);
      expect(onSelectionChange).toHaveBeenLastCalledWith(["a", "b", "c"]);
      for (const row of rows) expect(screen.getByRole("checkbox", { name: `Select ${row.supplier}` })).toBeChecked();
      expect(all).toBeChecked();
      expect((all as HTMLInputElement).indeterminate).toBe(false);
      await userEvent.click(all);
      expect(onSelectionChange).toHaveBeenLastCalledWith([]);
      expect(screen.getAllByRole("checkbox").some((box) => (box as HTMLInputElement).checked)).toBe(false);
    });

    it("from indeterminate the header checkbox selects all", async () => {
      render(<DataTable {...base} selectable defaultSelectedIds={["a"]} />);
      await userEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
      expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBeChecked();
    });

    it("shows the selected count and batch actions only when something is selected", async () => {
      render(
        <DataTable
          {...base}
          selectable
          batchActions={(selected) => <Button variant="secondary">Approve {selected.length}</Button>}
        />,
      );
      expect(screen.getByText("0 selected")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /Approve/ })).toBeNull();
      await userEvent.click(screen.getByRole("checkbox", { name: "Select Acme Foods" }));
      await userEvent.click(screen.getByRole("checkbox", { name: "Select Zeta Logistics" }));
      expect(screen.getByText("2 selected")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Approve 2" })).toBeInTheDocument();
    });

    it("keeps the selection when the order changes", async () => {
      render(<DataTable {...base} selectable sortable />);
      await userEvent.click(screen.getByRole("checkbox", { name: "Select Zeta Logistics" }));
      await userEvent.click(screen.getByRole("button", { name: "Supplier" }));
      expect(suppliers()).toEqual(["Acme Foods", "Mercado Norte", "Zeta Logistics"]);
      expect(screen.getByRole("checkbox", { name: "Select Zeta Logistics" })).toBeChecked();
      expect(screen.getByRole("checkbox", { name: "Select Acme Foods" })).not.toBeChecked();
    });

    it("can be controlled", async () => {
      function Controlled() {
        const [ids, setIds] = useState<string[]>(["c"]);
        return <DataTable {...base} selectable selectedIds={ids} onSelectionChange={setIds} />;
      }
      render(<Controlled />);
      expect(screen.getByRole("checkbox", { name: "Select Mercado Norte" })).toBeChecked();
      await userEvent.click(screen.getByRole("checkbox", { name: "Select Acme Foods" }));
      expect(screen.getByRole("checkbox", { name: "Select Acme Foods" })).toBeChecked();
      expect(screen.getByRole("checkbox", { name: "Select Mercado Norte" })).toBeChecked();
    });

    it("has no axe violations with none, some and all rows selected", async () => {
      const { container } = render(<DataTable {...base} selectable sortable batchActions={() => <Button variant="secondary">Approve</Button>} />);
      expect(await axe(container)).toHaveNoViolations();
      await userEvent.click(screen.getByRole("checkbox", { name: "Select Acme Foods" }));
      expect(await axe(container)).toHaveNoViolations();
      await userEvent.click(screen.getByRole("checkbox", { name: "Select all rows" }));
      expect(await axe(container)).toHaveNoViolations();
    });

    it("falls back to row numbers for names when getRowLabel is not given", () => {
      render(<DataTable columns={columns} rows={rows} selectable aria-label="Invoices" />);
      expect(screen.getByRole("checkbox", { name: "Select row 1" })).toBeInTheDocument();
    });
  });

  describe("expandable rows", () => {
    const expandedRow = (row: Invoice) => <p>Purchase order for {row.supplier}</p>;

    it("adds a toggle per row with aria-expanded, collapsed by default", () => {
      render(<DataTable {...base} expandedRow={expandedRow} />);
      const toggle = screen.getByRole("button", { name: "Details for Acme Foods" });
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByText("Purchase order for Acme Foods")).toBeNull();
    });

    it("expands and collapses a row, wiring aria-controls to the detail row", async () => {
      render(<DataTable {...base} expandedRow={expandedRow} />);
      const toggle = screen.getByRole("button", { name: "Details for Acme Foods" });
      await userEvent.click(toggle);
      expect(toggle).toHaveAttribute("aria-expanded", "true");
      const detail = screen.getByText("Purchase order for Acme Foods");
      expect(detail.closest("tr")).toHaveAttribute("id", toggle.getAttribute("aria-controls"));
      expect(suppliers().filter((s) => s === "Acme Foods")).toHaveLength(1);
      await userEvent.click(toggle);
      expect(toggle).toHaveAttribute("aria-expanded", "false");
      expect(screen.queryByText("Purchase order for Acme Foods")).toBeNull();
    });

    it("the detail row spans every column", async () => {
      render(<DataTable {...base} selectable expandedRow={expandedRow} />);
      await userEvent.click(screen.getByRole("button", { name: "Details for Acme Foods" }));
      const cell = screen.getByText("Purchase order for Acme Foods").closest("td")!;
      // checkbox + toggle + 4 data columns
      expect(cell).toHaveAttribute("colspan", "6");
    });

    it("can start expanded and keeps the detail under its row when sorting", async () => {
      render(<DataTable {...base} sortable expandedRow={expandedRow} defaultExpandedIds={["a"]} />);
      expect(screen.getByText("Purchase order for Zeta Logistics")).toBeInTheDocument();
      await userEvent.click(screen.getByRole("button", { name: "Supplier" }));
      const detailRow = screen.getByText("Purchase order for Zeta Logistics").closest("tr")!;
      expect(detailRow.previousElementSibling).toHaveTextContent("Zeta Logistics");
    });

    it("has no axe violations collapsed or expanded", async () => {
      const { container } = render(<DataTable {...base} selectable sortable expandedRow={expandedRow} />);
      expect(await axe(container)).toHaveNoViolations();
      await userEvent.click(screen.getByRole("button", { name: "Details for Acme Foods" }));
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe("empty", () => {
    it("shows an EmptyState instead of rows, keeping the headers", () => {
      render(<DataTable {...base} rows={[]} empty={{ title: "No exceptions", description: "Everything matched." }} />);
      expect(screen.getByText("No exceptions")).toBeInTheDocument();
      expect(screen.getByText("Everything matched.")).toBeInTheDocument();
      expect(screen.getByRole("columnheader", { name: "Supplier" })).toBeInTheDocument();
      expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    });

    it("renders a default message when no empty content is given", () => {
      render(<DataTable {...base} rows={[]} />);
      expect(screen.getByText("No rows to show")).toBeInTheDocument();
    });

    it("the empty state can carry an action and spans the table", () => {
      render(
        <DataTable
          {...base}
          selectable
          rows={[]}
          empty={{ title: "No exceptions", action: <Button variant="secondary">Clear filters</Button> }}
        />,
      );
      expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
      expect(screen.getByText("No exceptions").closest("td")).toHaveAttribute("colspan", "5");
    });

    it("disables select-all and has no axe violations when empty", async () => {
      const { container } = render(<DataTable {...base} selectable sortable rows={[]} empty={{ title: "No exceptions" }} />);
      expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBeDisabled();
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe("loading", () => {
    it("marks the table busy, shows skeleton rows and announces loading", () => {
      render(<DataTable {...base} loading />);
      expect(screen.getByRole("table", { name: "Invoices" })).toHaveAttribute("aria-busy", "true");
      expect(bodyRows()).toHaveLength(3);
      expect(screen.queryByText("Zeta Logistics")).toBeNull();
      expect(screen.getByRole("status")).toHaveTextContent("Loading rows");
    });

    it("keeps the headers and does not show the empty state while loading", () => {
      render(<DataTable {...base} rows={[]} loading empty={{ title: "No exceptions" }} />);
      expect(screen.getByRole("columnheader", { name: "Supplier" })).toBeInTheDocument();
      expect(screen.queryByText("No exceptions")).toBeNull();
    });

    it("is not busy once loaded", () => {
      render(<DataTable {...base} />);
      expect(screen.getByRole("table")).not.toHaveAttribute("aria-busy");
    });

    it("disables select-all and has no axe violations while loading", async () => {
      const { container } = render(<DataTable {...base} selectable sortable expandedRow={() => null} loading />);
      expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBeDisabled();
      expect(await axe(container)).toHaveNoViolations();
    });
  });

  describe("labels", () => {
    it("lets every string be replaced", () => {
      render(
        <DataTable
          {...base}
          selectable
          rows={rows}
          labels={{ selectAll: "Selecionar tudo", selectRow: (name) => `Selecionar ${name}`, selectedCount: (n) => `${n} selecionadas` }}
        />,
      );
      expect(screen.getByRole("checkbox", { name: "Selecionar tudo" })).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: "Selecionar Acme Foods" })).toBeInTheDocument();
      expect(screen.getByText("0 selecionadas")).toBeInTheDocument();
    });
  });

  describe("prefers-reduced-motion", () => {
    const css = readCss(__dirname, "DataTable.css");

    it("stops the loading shimmer", () => {
      expect(reducedMotionBlocks(css).length).toBeGreaterThan(0);
      expect(withoutReducedMotion(css)).toMatch(/animation\s*:/);
      expect(reducedMotionDisables(css, ".sds-table__skeleton", "animation")).toBe(true);
    });
  });
});
