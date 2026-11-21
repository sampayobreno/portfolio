import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";

import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { DataTable } from "./DataTable";
import type { DataTableColumn } from "./DataTable";

interface Exception {
  id: string;
  invoice: string;
  supplier: string;
  amount: number;
  status: "matched" | "review" | "rejected";
  due: string;
}

const rows: Exception[] = [
  { id: "1", invoice: "INV-2026-0412", supplier: "Mercado Norte", amount: 2480.5, status: "review", due: "2026-11-28" },
  { id: "2", invoice: "INV-2026-0413", supplier: "Acme Foods", amount: 312, status: "matched", due: "2026-12-02" },
  { id: "3", invoice: "INV-2026-0419", supplier: "Zeta Logistics", amount: 1190, status: "rejected", due: "2026-11-21" },
  { id: "4", invoice: "INV-2026-0421", supplier: "Atlas Packaging", amount: 87.2, status: "review", due: "2026-12-09" },
];

const statusTone = { matched: "success", review: "warning", rejected: "danger" } as const;
const statusLabel = { matched: "Matched", review: "Needs review", rejected: "Rejected" } as const;
const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "EUR" });

const columns: DataTableColumn<Exception>[] = [
  { id: "invoice", header: "Invoice", cell: (r) => r.invoice, sortValue: (r) => r.invoice },
  { id: "supplier", header: "Supplier", cell: (r) => r.supplier, sortValue: (r) => r.supplier },
  { id: "amount", header: "Amount", cell: (r) => money.format(r.amount), sortValue: (r) => r.amount, align: "end" },
  { id: "status", header: "Status", cell: (r) => <Badge tone={statusTone[r.status]}>{statusLabel[r.status]}</Badge>, sortValue: (r) => r.status },
  { id: "due", header: "Due", cell: (r) => r.due, sortValue: (r) => new Date(r.due) },
];

const meta = {
  title: "Components/DataTable",
  component: DataTable<Exception>,
  args: {
    columns,
    rows,
    caption: "Invoice exceptions",
    getRowId: (r) => r.id,
    getRowLabel: (r) => r.invoice,
  },
  argTypes: { density: { control: "inline-radio", options: [undefined, "compact", "comfortable"] } },
} satisfies Meta<typeof DataTable<Exception>>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sortable: Story = {
  args: { sortable: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Amount" }));
    await expect(canvas.getByRole("columnheader", { name: "Amount" })).toHaveAttribute("aria-sort", "ascending");
  },
};

export const SortedDescending: Story = {
  args: { sortable: true, defaultSort: { columnId: "amount", direction: "descending" } },
};

export const Selectable: Story = {
  args: {
    selectable: true,
    batchActions: (selected) => (
      <>
        <Button variant="primary">Approve {selected.length}</Button>
        <Button variant="secondary">Reject {selected.length}</Button>
      </>
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select INV-2026-0412" }));
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select INV-2026-0419" }));
    await expect(canvas.getByRole("checkbox", { name: "Select all rows" })).toHaveAttribute("aria-checked", "mixed");
  },
};

export const AllSelected: Story = {
  args: {
    selectable: true,
    defaultSelectedIds: rows.map((r) => r.id),
    batchActions: (selected) => <Button variant="primary">Approve {selected.length}</Button>,
  },
};

export const ExpandableRows: Story = {
  args: {
    expandedRow: (r) => (
      <p style={{ margin: 0 }}>
        {r.invoice} from {r.supplier}. Purchase order PO-7731, three lines, one quantity differs by 2 units.
      </p>
    ),
    defaultExpandedIds: ["1"],
  },
};

export const Full: Story = {
  args: {
    sortable: true,
    selectable: true,
    expandedRow: (r) => <p style={{ margin: 0 }}>Details for {r.invoice}.</p>,
    batchActions: (selected) => <Button variant="primary">Approve {selected.length}</Button>,
  },
};

export const Loading: Story = { args: { loading: true, sortable: true, selectable: true } };

export const Empty: Story = {
  args: {
    rows: [],
    sortable: true,
    selectable: true,
    empty: {
      title: "No exceptions to review",
      description: "Every invoice from this week matched its purchase order.",
      action: <Button variant="secondary">Clear filters</Button>,
    },
  },
};

export const Compact: Story = { args: { density: "compact", sortable: true, selectable: true } };

export const NarrowViewport: Story = {
  args: { sortable: true, selectable: true },
  decorators: [
    (Story) => (
      <div style={{ maxInlineSize: 360 }}>
        <Story />
      </div>
    ),
  ],
};
