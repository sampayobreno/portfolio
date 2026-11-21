import { useCallback, useId, useMemo, useRef, useState } from "react";
import type { RefObject } from "react";

import { Badge, Button, DataTable, Dialog, EmptyState, Radio, Suggestion, ToastProvider, useSuggestion, useToast } from "../index";
import type { DataTableColumn } from "../index";
import {
  candidateOrders,
  findInvoice,
  findPurchaseOrder,
  formatDate,
  formatMoney,
  noSuggestionReason,
  policy,
  suggestPurchaseOrder,
} from "./invoiceMatching";
import type { Invoice, PurchaseOrder } from "./invoiceMatching";
import { simulate } from "./simulate";
import type { SimulationOptions } from "./simulate";
import { invoiceMatchCopy } from "./invoiceCopy";
import "./InvoiceMatch.css";

export { invoiceMatchCopy } from "./invoiceCopy";

const copy = invoiceMatchCopy;

export interface InvoiceMatchProps {
  invoiceId: string;
  /** Story and test control for the simulated lookup: latency, or force `error` / `none`. */
  simulate?: SimulationOptions;
}

/** Screen D4: the exception detail of an invoice that has no purchase order yet. */
export function InvoiceMatch(props: InvoiceMatchProps) {
  return (
    <ToastProvider density="compact">
      <InvoiceMatchScreen {...props} />
    </ToastProvider>
  );
}

function InvoiceMatchScreen({ invoiceId, simulate: simulation = {} }: InvoiceMatchProps) {
  const invoice = findInvoice(invoiceId);
  if (!invoice) {
    return (
      <div className="demo-invoice" data-density="compact">
        <EmptyState title={copy.notFoundTitle} description={copy.notFoundDescription} density="compact" />
      </div>
    );
  }
  // Keyed by invoice and simulation, so a different invoice starts the screen over.
  return <InvoiceDetail key={`${invoice.id}-${JSON.stringify(simulation)}`} invoice={invoice} simulation={simulation} />;
}

function amountDifference(invoice: Invoice, order: PurchaseOrder): string {
  const delta = Math.round((order.amount - invoice.amount) * 100) / 100;
  if (delta === 0) return copy.table.amountSame;
  const text = formatMoney(Math.abs(delta), order.currency);
  return delta < 0 ? copy.table.amountLower(text) : copy.table.amountHigher(text);
}

function InvoiceDetail({ invoice, simulation }: { invoice: Invoice; simulation: SimulationOptions }) {
  const id = useId();
  const toast = useToast();
  const [matchedId, setMatchedId] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  // True when the pick came from the suggestion's Edit: dismissing would then discard that work.
  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const toastIdRef = useRef<string | null>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const suggestionRef = useRef<HTMLDivElement>(null);

  // `original` is the live matched PO (null = unmatched); a primitive, so its identity is stable.
  const s = useSuggestion<string | null>({
    fetcher: (signal) => simulate(() => suggestPurchaseOrder(invoice, copy.evidence), simulation, signal),
    original: matchedId,
    minConfidence: policy.minConfidence,
  });
  const sRef = useRef(s);
  sRef.current = s;

  const matched = s.value;
  const open = s.state === "suggested" || s.state === "lowConfidence";
  // A match the person made themselves. A match through the suggestion is undone in place.
  const manualMatch = matched !== null && s.state !== "accepted";
  const orders = useMemo(() => candidateOrders(invoice), [invoice]);

  const dismissToast = () => {
    if (toastIdRef.current) toast.dismiss(toastIdRef.current);
    toastIdRef.current = null;
  };

  const raiseToast = (poId: string, undo: () => void) => {
    dismissToast();
    toastIdRef.current = toast.show({ tone: "success", message: copy.toastMatched(invoice.number, poId), undo });
  };

  /** Undoes a match made through the suggestion. Safe to call twice: the second call finds nothing to undo. */
  const undoSuggestionMatch = useCallback(() => {
    const restored = sRef.current.undo();
    if (restored === undefined) return;
    setMatchedId(restored);
    setPicked(null);
  }, []);

  const matchViaSuggestion = (poId: string) => {
    s.accept(poId);
    setMatchedId(poId);
    setPicked(null);
    setEditing(false);
    raiseToast(poId, undoSuggestionMatch);
  };

  const matchManually = (poId: string) => {
    setMatchedId(poId);
    setPicked(null);
    setEditing(false);
    // Only undoes this match: if the person already removed it or matched another PO, do nothing.
    raiseToast(poId, () => setMatchedId((current) => (current === poId ? null : current)));
  };

  const matchSelected = () => {
    if (picked === null) return;
    // Only a pick that started from the suggestion's Edit is an edited acceptance. A pick the person
    // made on their own is a manual override: it is not recorded or announced as "Suggestion applied".
    if (open && editing) matchViaSuggestion(picked);
    else matchManually(picked);
  };

  const handleEdit = (poId: string | null) => {
    if (poId === null) return;
    setPicked(poId);
    setEditing(true);
    tableRef.current?.querySelector<HTMLInputElement>(`input[type="radio"][value="${poId}"]`)?.focus();
  };

  const handleDismiss = () => {
    if (editing) setConfirmOpen(true);
    else s.dismiss();
  };

  const confirmDiscard = () => {
    setConfirmOpen(false);
    setPicked(null);
    setEditing(false);
    s.dismiss();
  };

  // After a discard the dismissed Suggestion is where focus belongs; on Keep editing the opener (Dismiss) is.
  const returnFocusTo = useMemo<RefObject<HTMLElement | null>>(
    () => ({
      get current() {
        return sRef.current.state === "dismissed" ? (suggestionRef.current?.querySelector<HTMLElement>(".sds-suggestion") ?? null) : null;
      },
    }),
    [],
  );

  const columns: DataTableColumn<PurchaseOrder>[] = [
    {
      id: "pick",
      header: <span className="sds-visually-hidden">{copy.actions.matchSelected}</span>,
      cell: (order) => (
        <Radio
          name={`${id}-po`}
          value={order.id}
          checked={picked === order.id}
          disabled={matched !== null}
          onChange={() => setPicked(order.id)}
          label={<span className="sds-visually-hidden">{copy.table.pick(order.id)}</span>}
          density="compact"
        />
      ),
    },
    {
      id: "po",
      header: copy.table.purchaseOrder,
      sortValue: (order) => order.id,
      cell: (order) => (
        <span className="demo-invoice__po">
          <strong>{order.id}</strong>
          {matched === order.id ? <Badge tone="success">{copy.table.matched}</Badge> : null}
          {open && s.suggestion?.value === order.id && matched === null ? <Badge tone="info">{copy.table.suggestedMark}</Badge> : null}
        </span>
      ),
    },
    { id: "supplier", header: copy.table.supplier, sortValue: (order) => order.supplier, cell: (order) => order.supplier },
    {
      id: "amount",
      header: copy.table.amount,
      align: "end",
      sortValue: (order) => order.amount,
      cell: (order) => (
        <span className="demo-invoice__amount">
          <span>{formatMoney(order.amount, order.currency)}</span>
          <span className="demo-invoice__amount-diff">{amountDifference(invoice, order)}</span>
        </span>
      ),
    },
    { id: "delivery", header: copy.table.delivery, sortValue: (order) => order.deliveryDate, cell: (order) => formatDate(order.deliveryDate) },
  ];

  const reason = noSuggestionReason(invoice);
  const noSuggestionText =
    reason === "amount-limit" ? copy.noSuggestion["amount-limit"](formatMoney(policy.amountLimit, invoice.currency)) : copy.noSuggestion[reason];

  return (
    <section className="demo-invoice" data-density="compact" aria-labelledby={`${id}-title`}>
      {/* The section is the query container; the grid is its child, so the @container rules can style it. */}
      <div className="demo-invoice__layout">
      <header className="demo-invoice__header">
        <div className="demo-invoice__heading">
          <h2 id={`${id}-title`} className="demo-invoice__title">
            {copy.title(invoice.number)}
          </h2>
          {matched ? <Badge tone="success">{copy.statusMatched(matched)}</Badge> : <Badge tone="warning">{copy.statusUnmatched}</Badge>}
        </div>
        <p className="demo-invoice__example">
          <Badge tone="neutral">{copy.exampleData}</Badge>
          <span>{copy.exampleNote}</span>
        </p>
      </header>

      <div className="demo-invoice__main">
        <div className="demo-invoice__panel">
          <h3 className="demo-invoice__heading-3">
            {copy.facts.heading}
          </h3>
          <dl className="demo-invoice__facts">
            <div>
              <dt>{copy.facts.supplier}</dt>
              <dd>{invoice.supplier}</dd>
            </div>
            <div>
              <dt>{copy.facts.amount}</dt>
              <dd>{formatMoney(invoice.amount, invoice.currency)}</dd>
            </div>
            <div>
              <dt>{copy.facts.date}</dt>
              <dd>{formatDate(invoice.date)}</dd>
            </div>
            <div>
              <dt>{copy.facts.reference}</dt>
              <dd>{invoice.reference || copy.facts.noReference}</dd>
            </div>
            <div className="demo-invoice__fact-wide">
              <dt>{copy.facts.description}</dt>
              <dd>{invoice.description}</dd>
            </div>
          </dl>
        </div>

        <div className="demo-invoice__panel">
          <h3 className="demo-invoice__heading-3">
            {copy.table.caption}
          </h3>
          <div ref={tableRef}>
            <DataTable
              aria-label={copy.table.caption}
              columns={columns}
              rows={orders}
              getRowId={(order) => order.id}
              getRowLabel={(order) => order.id}
              sortable
              density="compact"
            />
          </div>
          <div className="demo-invoice__bar">
            <p className="demo-invoice__hint">{copy.actions.hint}</p>
            <div className="demo-invoice__bar-actions">
              {picked !== null ? (
                <Button
                  variant="ghost"
                  density="compact"
                  onClick={() => {
                    setPicked(null);
                    setEditing(false);
                  }}
                >
                  {copy.actions.clearSelection}
                </Button>
              ) : null}
              {manualMatch ? (
                <Button
                  variant="secondary"
                  density="compact"
                  onClick={() => {
                    setMatchedId(null);
                    dismissToast();
                  }}
                >
                  {copy.actions.removeMatch}
                </Button>
              ) : null}
              <Button variant="primary" density="compact" onClick={matchSelected} disabled={picked === null || matched !== null}>
                {copy.actions.matchSelected}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <aside className="demo-invoice__aside" aria-label={copy.suggestionHeading} ref={suggestionRef}>
        {manualMatch ? (
          // The suggestion is advisory: once the person matched by hand, a candidate (even one that
          // arrives late) is not shown and can never be applied over their match.
          <p className="demo-invoice__reason">{copy.manualMatchNote}</p>
        ) : (
        <Suggestion<string | null>
          variant="card"
          density="compact"
          state={s.state}
          suggestion={s.suggestion}
          renderValue={(poId) => (poId === null ? null : `${poId} · ${findPurchaseOrder(poId)?.supplier ?? ""}`)}
          onAccept={(poId) => {
            if (poId !== null) matchViaSuggestion(poId);
          }}
          onEdit={handleEdit}
          onDismiss={handleDismiss}
          onUndo={() => {
            undoSuggestionMatch();
            dismissToast();
          }}
          onRetry={s.retry}
        />
        )}
        {s.state === "none" && !manualMatch ? <p className="demo-invoice__reason">{noSuggestionText}</p> : null}
        <p className="demo-invoice__simulation">{copy.simulationNote}</p>
      </aside>
      </div>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} title={copy.discard.title} destructive density="compact" returnFocusTo={returnFocusTo}>
        <p className="demo-dialog__text">{copy.discard.body}</p>
        <div className="demo-dialog__actions">
          <Button variant="secondary" density="compact" data-autofocus="" onClick={() => setConfirmOpen(false)}>
            {copy.discard.keep}
          </Button>
          <Button variant="danger" density="compact" onClick={confirmDiscard}>
            {copy.discard.confirm}
          </Button>
        </div>
      </Dialog>
    </section>
  );
}
