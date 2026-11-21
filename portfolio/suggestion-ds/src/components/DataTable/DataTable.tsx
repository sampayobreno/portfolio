import { Fragment, useId, useState } from "react";
import type { ReactNode } from "react";

import { Button } from "../Button/Button";
import { Checkbox } from "../Checkbox/Checkbox";
import { EmptyState } from "../EmptyState/EmptyState";
import type { EmptyStateProps } from "../EmptyState/EmptyState";
import type { Density } from "../types";
import "../shared.css";
import "./DataTable.css";

/** A value a column can be sorted by. Empty values (`null`, `undefined`) always sort last. */
export type SortValue = string | number | boolean | Date | null | undefined;

export interface DataTableColumn<T> {
  /** Stable key. Also names the column in `defaultSort`. */
  id: string;
  /** Visible column header. Use a string when you can: it is also read out in the sort announcement. */
  header: ReactNode;
  /** Renders the cell for a row. */
  cell: (row: T) => ReactNode;
  /** Gives the column a sort button (when the table has `sortable`). Return the value to compare. */
  sortValue?: (row: T) => SortValue;
  align?: "start" | "end";
}

export type SortDirection = "ascending" | "descending";

export interface DataTableSort {
  columnId: string;
  direction: SortDirection;
}

/** Every string the table renders. Pass any subset to translate or reword. */
export interface DataTableLabels {
  /** Name of the header checkbox. */
  selectAll: string;
  /** Name of a row checkbox; receives the row label. */
  selectRow: (rowLabel: string) => string;
  /** Count shown next to the batch actions. */
  selectedCount: (count: number) => string;
  /** Name of a row's expand toggle; receives the row label. The state is carried by aria-expanded. */
  rowDetails: (rowLabel: string) => string;
  /** Hidden header text of the expand column. */
  detailsColumn: string;
  /** Announced after a sort change. */
  sortedBy: (columnLabel: string, direction: SortDirection) => string;
  /** Announced while loading. */
  loading: string;
  /** Title of the default empty state. */
  empty: string;
  /** Fallback row label, for example "row 3". */
  rowFallback: (position: number) => string;
  /** Fallback name of the scrollable region when there is no caption or aria-label. */
  table: string;
}

const defaultLabels: DataTableLabels = {
  selectAll: "Select all rows",
  selectRow: (rowLabel) => `Select ${rowLabel}`,
  selectedCount: (count) => `${count} selected`,
  rowDetails: (rowLabel) => `Details for ${rowLabel}`,
  detailsColumn: "Details",
  sortedBy: (columnLabel, direction) => `Sorted by ${columnLabel}, ${direction === "ascending" ? "ascending" : "descending"}`,
  loading: "Loading rows",
  empty: "No rows to show",
  rowFallback: (position) => `row ${position}`,
  table: "Table",
};

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  /**
   * Stable id for a row. Selection and expansion are keyed by it, so they survive sorting and
   * new data. Default: the row's position in `rows`, which is only stable while `rows` keeps its order.
   */
  getRowId?: (row: T, index: number) => string;
  /** Human name of a row, used in checkbox and toggle names. Default "row 1", "row 2", ... */
  getRowLabel?: (row: T, index: number) => string;
  /** Visible caption. Names the table unless `aria-label` is given. */
  caption?: ReactNode;
  "aria-label"?: string;

  /** Turns on sort buttons for columns that have a `sortValue`. Click: ascending, descending, original order. */
  sortable?: boolean;
  defaultSort?: DataTableSort;

  /** Adds a checkbox column. The header checkbox selects all rows and is indeterminate for a partial selection. */
  selectable?: boolean;
  /** Controlled selection (row ids). Pair with `onSelectionChange`. */
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  /** Rendered next to the selected count when at least one row is selected. */
  batchActions?: (selectedRows: T[]) => ReactNode;

  /** Makes rows expandable. Returns the detail content shown under a row. */
  expandedRow?: (row: T) => ReactNode;
  defaultExpandedIds?: string[];

  loading?: boolean;
  /** Shown, through EmptyState, when there are no rows and the table is not loading. */
  empty?: EmptyStateProps;

  labels?: Partial<DataTableLabels>;
  density?: Density;
  className?: string;
}

const LOADING_ROWS = 3;
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

function normalise(value: SortValue): string | number | null {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "boolean") return Number(value);
  return value;
}

function compare(a: SortValue, b: SortValue): number {
  const left = normalise(a);
  const right = normalise(b);
  if (left === null || right === null) return left === right ? 0 : left === null ? 1 : -1;
  if (typeof left === "number" && typeof right === "number") return left - right;
  return collator.compare(String(left), String(right));
}

function SortIcon({ direction }: { direction?: SortDirection }) {
  return (
    <svg className="sds-table__sort-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d="M8 3.5l3 3.5H5z" fill="currentColor" opacity={direction === "descending" ? 0.25 : 1} />
      <path d="M8 12.5L5 9h6z" fill="currentColor" opacity={direction === "ascending" ? 0.25 : 1} />
    </svg>
  );
}

function Chevron({ expanded }: { expanded: boolean }) {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false">
      <path d={expanded ? "M4 6l4 4 4-4" : "M6 4l4 4-4 4"} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  getRowLabel,
  caption,
  "aria-label": ariaLabel,
  sortable = false,
  defaultSort,
  selectable = false,
  selectedIds: selectedIdsProp,
  defaultSelectedIds,
  onSelectionChange,
  batchActions,
  expandedRow,
  defaultExpandedIds,
  loading = false,
  empty,
  labels,
  density,
  className,
}: DataTableProps<T>) {
  const text = { ...defaultLabels, ...labels };
  const baseId = useId();

  const [sort, setSort] = useState<DataTableSort | null>(defaultSort ?? null);
  const [sortMessage, setSortMessage] = useState("");
  const [internalSelection, setInternalSelection] = useState<string[]>(defaultSelectedIds ?? []);
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(defaultExpandedIds));

  const entries = rows.map((row, index) => ({
    row,
    id: getRowId ? getRowId(row, index) : String(index),
    label: getRowLabel ? getRowLabel(row, index) : text.rowFallback(index + 1),
  }));

  const sortColumn = sort ? columns.find((column) => column.id === sort.columnId && column.sortValue) : undefined;
  let ordered = entries;
  if (sort && sortColumn?.sortValue) {
    const { sortValue } = sortColumn;
    const factor = sort.direction === "ascending" ? 1 : -1;
    // Empty values stay last in both directions, so only real comparisons are flipped.
    ordered = [...entries].sort((a, b) => {
      const left = sortValue(a.row);
      const right = sortValue(b.row);
      if (normalise(left) === null || normalise(right) === null) return compare(left, right);
      return factor * compare(left, right);
    });
  }

  const selectedIds = selectedIdsProp ?? internalSelection;
  const selectedSet = new Set(selectedIds);
  const selectedEntries = entries.filter((entry) => selectedSet.has(entry.id));
  const allSelected = entries.length > 0 && selectedEntries.length === entries.length;
  const someSelected = selectedEntries.length > 0 && !allSelected;

  const commitSelection = (ids: string[]) => {
    if (selectedIdsProp === undefined) setInternalSelection(ids);
    onSelectionChange?.(ids);
  };
  const toggleRow = (id: string) => {
    commitSelection(selectedSet.has(id) ? selectedIds.filter((existing) => existing !== id) : [...selectedIds, id]);
  };
  const toggleAll = () => commitSelection(allSelected ? [] : entries.map((entry) => entry.id));

  const toggleExpanded = (id: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const cycleSort = (column: DataTableColumn<T>) => {
    const label = typeof column.header === "string" ? column.header : column.id;
    if (sort?.columnId !== column.id) {
      setSort({ columnId: column.id, direction: "ascending" });
      setSortMessage(text.sortedBy(label, "ascending"));
    } else if (sort.direction === "ascending") {
      setSort({ columnId: column.id, direction: "descending" });
      setSortMessage(text.sortedBy(label, "descending"));
    } else {
      setSort(null);
      setSortMessage("");
    }
  };

  const columnCount = columns.length + (selectable ? 1 : 0) + (expandedRow ? 1 : 0);
  const regionLabel = ariaLabel ?? (typeof caption === "string" ? caption : text.table);
  const isEmpty = !loading && entries.length === 0;

  return (
    <div className={["sds-table", className].filter(Boolean).join(" ")} data-density={density}>
      {selectable ? (
        <div className="sds-table__toolbar">
          <p className="sds-table__count" role="status">
            {text.selectedCount(selectedEntries.length)}
          </p>
          {selectedEntries.length > 0 && batchActions ? (
            <div className="sds-table__batch">{batchActions(selectedEntries.map((entry) => entry.row))}</div>
          ) : null}
        </div>
      ) : null}

      <div className="sds-table__scroll" role="region" aria-label={regionLabel} tabIndex={0}>
        <table className="sds-table__table" aria-label={ariaLabel} aria-busy={loading ? true : undefined}>
          {caption ? <caption className="sds-table__caption">{caption}</caption> : null}
          <thead>
            <tr>
              {selectable ? (
                <th scope="col" className="sds-table__utility">
                  <Checkbox
                    className="sds-table__checkbox"
                    label={<span className="sds-visually-hidden">{text.selectAll}</span>}
                    checked={allSelected}
                    indeterminate={someSelected}
                    disabled={loading || entries.length === 0}
                    onChange={toggleAll}
                  />
                </th>
              ) : null}
              {expandedRow ? (
                <th scope="col" className="sds-table__utility">
                  <span className="sds-visually-hidden">{text.detailsColumn}</span>
                </th>
              ) : null}
              {columns.map((column) => {
                const canSort = sortable && Boolean(column.sortValue);
                const direction = sort?.columnId === column.id ? sort.direction : undefined;
                return (
                  <th key={column.id} scope="col" aria-sort={direction} data-align={column.align} data-column={column.id}>
                    {canSort ? (
                      <button type="button" className="sds-table__sort" onClick={() => cycleSort(column)} data-sorted={direction ? "" : undefined}>
                        <span>{column.header}</span>
                        <SortIcon direction={direction} />
                      </button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: LOADING_ROWS }, (_, rowIndex) => (
                  <tr key={rowIndex} className="sds-table__row" aria-hidden="true">
                    {Array.from({ length: columnCount }, (_, cellIndex) => (
                      <td key={cellIndex}>
                        <span className="sds-table__skeleton" />
                      </td>
                    ))}
                  </tr>
                ))
              : null}

            {isEmpty ? (
              <tr className="sds-table__empty">
                <td colSpan={columnCount}>
                  <EmptyState {...(empty ?? { title: text.empty })} density={density} />
                </td>
              </tr>
            ) : null}

            {!loading
              ? ordered.map(({ row, id, label }) => {
                  const isSelected = selectedSet.has(id);
                  const isExpanded = expanded.has(id);
                  const detailId = `${baseId}-detail-${id}`;
                  return (
                    <Fragment key={id}>
                      <tr className="sds-table__row" data-selected={isSelected ? "" : undefined} data-expanded={isExpanded ? "" : undefined}>
                        {selectable ? (
                          <td className="sds-table__utility">
                            <Checkbox
                              className="sds-table__checkbox"
                              label={<span className="sds-visually-hidden">{text.selectRow(label)}</span>}
                              checked={isSelected}
                              onChange={() => toggleRow(id)}
                            />
                          </td>
                        ) : null}
                        {expandedRow ? (
                          <td className="sds-table__utility">
                            <Button
                              variant="ghost"
                              aria-label={text.rowDetails(label)}
                              aria-expanded={isExpanded}
                              aria-controls={detailId}
                              onClick={() => toggleExpanded(id)}
                            >
                              <Chevron expanded={isExpanded} />
                            </Button>
                          </td>
                        ) : null}
                        {columns.map((column) => (
                          <td key={column.id} data-align={column.align} data-column={column.id}>
                            {column.cell(row)}
                          </td>
                        ))}
                      </tr>
                      {expandedRow && isExpanded ? (
                        <tr id={detailId} className="sds-table__detail">
                          <td colSpan={columnCount}>{expandedRow(row)}</td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })
              : null}
          </tbody>
        </table>
      </div>

      <div className="sds-visually-hidden" role="status">
        {loading ? text.loading : sortMessage}
      </div>
    </div>
  );
}
