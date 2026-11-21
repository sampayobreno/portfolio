import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { htmlLang } from "../i18n";
import type { Locale } from "../i18n";
import { Badge, Button, InlineAlert, Select, Suggestion, TextField, useSuggestion } from "../index";
import { addressCopy } from "./addressCopy";
import type { AddressCopy } from "./addressCopy";
import { countryName, suggestAddress } from "./addressLookup";
import { compareAddress } from "./compareAddress";
import type { Address } from "./compareAddress";
import { simulate } from "./simulate";
import type { SimulationOptions } from "./simulate";
import "./AddressStep.css";

export { addressStepCopy } from "./addressCopy";

export type { Address } from "./compareAddress";
export { compareAddress } from "./compareAddress";

/** Candidates below this are shown with a warning and an extra confirmation. */
const MIN_CONFIDENCE = 0.75;

/**
 * What the loading placeholder reserves: the suggested address and the four rows of evidence (street, postcode,
 * city, country), each with its values on one line. The result then takes the room that is already there and the
 * fields below do not jump. See `SuggestionLoadingShape`.
 */
const LOADING_SHAPE = { valueLines: 1, evidenceRows: 4, evidenceLines: 1 } as const;

/** How long the person must stop editing before the lookup runs again. */
export const DEFAULT_DEBOUNCE_MS = 300;

export interface AddressStepProps {
  /** Language of every string, including the country names. Default `en`. `pseudo` is for layout checks. */
  locale?: Locale;
  /** The address the person starts with (typed earlier, or from a saved profile). */
  initial: Address;
  /** Story and test control for the simulated lookup: latency, or force `error` / `none`. */
  simulate?: SimulationOptions;
  /** Quiet time after the last edit before the suggestion looks again. Default 300. Tests pass 0. */
  debounceMs?: number;
  /** Called with the person's own address when they continue, never with an unapplied suggestion. */
  onContinue?: (address: Address) => void;
}

/** The suggested address as one line, with the parts that change marked (underline and a word, not colour alone). */
function AddressLine({ original, suggested, locale, copy }: { original: Address; suggested: Address; locale: Locale; copy: AddressCopy }) {
  const changed = new Set(compareAddress(original, suggested).map((difference) => difference.field));
  const part = (field: keyof Address, text: string) =>
    changed.has(field) ? (
      <span className="demo-address__changed">
        {text}
        <span className="sds-visually-hidden"> ({copy.changedHint})</span>
      </span>
    ) : (
      text
    );
  return (
    <>
      {part("street", suggested.street)}, {part("postcode", suggested.postcode)} {part("city", suggested.city)},{" "}
      {part("country", countryName(suggested.country, locale))}
    </>
  );
}

/** Screen M2: the shipping address step of a mobile checkout. */
export function AddressStep({ locale = "en", ...props }: AddressStepProps) {
  // A different locale starts the step over: the evidence of an old suggestion would stay in the old language.
  return <AddressForm key={locale} locale={locale} {...props} />;
}

function AddressForm({ locale, initial, simulate: simulation = {}, debounceMs = DEFAULT_DEBOUNCE_MS, onContinue }: AddressStepProps & { locale: Locale }) {
  const copy = useMemo(() => addressCopy(locale), [locale]);
  const id = useId();
  // The fields render this state. It is a controlled value: accept and undo write back into it in the
  // same handler, so it always equals what `useSuggestion` calls `value` (see AddressSuggestion).
  const [address, setAddress] = useState<Address>(initial);
  // Counts the person's own edits to what the lookup reads. The suggestion looks again when it changes.
  const [edits, setEdits] = useState(0);
  // Bumped when an edit settles an accepted suggestion: a new lookup starts for the new text.
  const [epoch, setEpoch] = useState(0);
  const [saved, setSaved] = useState(false);

  const edit = (field: keyof Address) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = event.target.value;
    setAddress((current) => ({ ...current, [field]: value }));
    setEdits((count) => count + 1);
    setSaved(false);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onContinue?.(address);
    setSaved(true);
  };

  return (
    <div className="demo-address" data-density="comfortable" lang={htmlLang(locale)}>
      <header className="demo-address__header">
        <p className="demo-address__step">{copy.step}</p>
        <h2 id={`${id}-title`} className="demo-address__title">
          {copy.title}
        </h2>
        <p className="demo-address__example">
          <Badge tone="neutral">{copy.exampleData}</Badge>
          <span>{copy.exampleNote}</span>
        </p>
      </header>

      <form className="demo-address__form" aria-labelledby={`${id}-title`} onSubmit={submit} noValidate>
        <TextField label={copy.fields.street} value={address.street} onChange={edit("street")} autoComplete="address-line1" density="comfortable" />
        <div className="demo-address__row">
          <TextField label={copy.fields.postcode} value={address.postcode} onChange={edit("postcode")} autoComplete="postal-code" density="comfortable" />
          <TextField label={copy.fields.city} value={address.city} onChange={edit("city")} autoComplete="address-level2" density="comfortable" />
        </div>

        <Select label={copy.fields.country} options={copy.countries} value={address.country} onChange={edit("country")} autoComplete="country" density="comfortable" />

        {/* After every field its evidence covers (street, postcode, city and country). */}
        <AddressSuggestion
          key={epoch}
          address={address}
          locale={locale}
          copy={copy}
          edits={edits}
          simulation={simulation}
          debounceMs={debounceMs}
          onChange={(next) => {
            setAddress(next);
            setSaved(false);
          }}
          onSettle={() => setEpoch((value) => value + 1)}
        />

        {saved ? (
          <InlineAlert tone="success" density="comfortable">
            {copy.saved}
          </InlineAlert>
        ) : null}
        <Button type="submit" variant="primary" density="comfortable">
          {copy.continue}
        </Button>
        <p className="demo-address__simulation">{copy.simulationNote}</p>
      </form>
    </div>
  );
}

interface AddressSuggestionProps {
  address: Address;
  locale: Locale;
  copy: AddressCopy;
  edits: number;
  simulation: SimulationOptions;
  debounceMs: number;
  onChange: (next: Address) => void;
  onSettle: () => void;
}

/**
 * Owns the `useSuggestion` instance for the address, and follows the host contract:
 * - `original` is the live address (state in the parent, so its identity is stable between renders).
 * - The parent renders the address state rather than `s.value`, which is allowed because the two are
 *   always equal between renders: accept and undo write back into it in the same handler. (Rendering
 *   `s.value` would freeze the fields while `accepted`, the hook's only exit from which is undo.)
 * - While the person is editing, the Suggestion is not rendered at all: the stale candidate cannot be
 *   applied and its live region says nothing per keystroke. After `debounceMs` without an edit the
 *   lookup runs again (`retry`) and the Suggestion comes back at `loading`, so the person hears one
 *   result, not one announcement per key.
 *   `retry` is ignored while `accepted`; there an edit means the person has moved on from the
 *   suggestion, so after the quiet time the parent remounts this component (a new `key`): Undo is gone,
 *   the typed text stays, and a fresh lookup runs for it.
 * - The slot's loading placeholder mirrors the result's size (see LOADING_SHAPE), so the fields below do not jump when it answers.
 */
function AddressSuggestion({ address, locale, copy, edits, simulation, debounceMs, onChange, onSettle }: AddressSuggestionProps) {
  const s = useSuggestion<Address>({
    fetcher: (signal) => simulate(() => suggestAddress(address, locale), simulation, signal),
    original: address,
    minConfidence: MIN_CONFIDENCE,
  });
  const sRef = useRef(s);
  sRef.current = s;
  const onSettleRef = useRef(onSettle);
  onSettleRef.current = onSettle;

  // The edit count the lookup has caught up with. Different from `edits` = the person is mid-edit.
  const [caughtUp, setCaughtUp] = useState(edits);
  const editing = edits !== caughtUp;
  useEffect(() => {
    if (!editing) return;
    const timer = setTimeout(() => {
      setCaughtUp(edits);
      if (sRef.current.state === "accepted") onSettleRef.current();
      else sRef.current.retry();
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [editing, edits, debounceMs]);

  return (
    <div className="demo-address__slot" data-editing={editing ? "" : undefined}>
      {editing ? null : (
        <Suggestion<Address>
          variant="inline"
          density="comfortable"
          state={s.state}
          suggestion={s.suggestion}
          labels={copy.suggestion}
          loadingShape={LOADING_SHAPE}
          loadingPreview={<AddressLine original={address} suggested={address} locale={locale} copy={copy} />}
          renderValue={(value) => <AddressLine original={address} suggested={value} locale={locale} copy={copy} />}
          onAccept={(value) => {
            s.accept(value);
            onChange(value);
          }}
          onDismiss={s.dismiss}
          onUndo={() => {
            const restored = s.undo();
            if (restored !== undefined) onChange(restored);
          }}
          onRetry={s.retry}
        />
      )}
    </div>
  );
}
