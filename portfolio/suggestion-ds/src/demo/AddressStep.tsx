import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { Badge, Button, InlineAlert, Select, Suggestion, TextField, useSuggestion } from "../index";
import { addressStepCopy } from "./addressCopy";
import { countryName, suggestAddress } from "./addressLookup";
import { compareAddress } from "./compareAddress";
import type { Address } from "./compareAddress";
import { simulate } from "./simulate";
import type { SimulationOptions } from "./simulate";
import "./AddressStep.css";

export { addressStepCopy } from "./addressCopy";

const copy = addressStepCopy;

export type { Address } from "./compareAddress";
export { compareAddress } from "./compareAddress";

/** Candidates below this are shown with a warning and an extra confirmation. */
const MIN_CONFIDENCE = 0.75;

export interface AddressStepProps {
  /** The address the person starts with (typed earlier, or from a saved profile). */
  initial: Address;
  /** Story and test control for the simulated lookup: latency, or force `error` / `none`. */
  simulate?: SimulationOptions;
  /** Called with the person's own address when they continue, never with an unapplied suggestion. */
  onContinue?: (address: Address) => void;
}

/** The suggested address as one line, with the parts that change marked (underline and a word, not colour alone). */
function AddressLine({ original, suggested }: { original: Address; suggested: Address }) {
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
      {part("country", countryName(suggested.country))}
    </>
  );
}

/** Screen M2: the shipping address step of a mobile checkout. */
export function AddressStep({ initial, simulate: simulation = {}, onContinue }: AddressStepProps) {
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
    <div className="demo-address" data-density="comfortable">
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

        <AddressSuggestion
          key={epoch}
          address={address}
          edits={edits}
          simulation={simulation}
          onChange={(next) => {
            setAddress(next);
            setSaved(false);
          }}
          onSettle={() => setEpoch((value) => value + 1)}
        />

        <Select label={copy.fields.country} options={copy.countries} value={address.country} onChange={edit("country")} autoComplete="country" density="comfortable" />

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
  edits: number;
  simulation: SimulationOptions;
  onChange: (next: Address) => void;
  onSettle: () => void;
}

/**
 * Owns the `useSuggestion` instance for the address, and follows the host contract:
 * - `original` is the live address (state in the parent, so its identity is stable between renders).
 * - The parent renders the address state rather than `s.value`: accept and undo write back into it in
 *   the same handler, so the two are always equal. (Rendering `s.value` would freeze the fields while
 *   `accepted`, because the hook has no way out of that state except undo.)
 * - When the person edits, the suggestion looks again (`retry`), so a stale candidate can never be
 *   applied. `retry` is ignored while `accepted`; there an edit means the person has moved on from the
 *   suggestion, so the parent remounts this component (a new `key`): Undo goes away, the typed text
 *   stays, and a fresh lookup runs for it.
 *
 * It runs on every edit and relies on the lookup's own delay to absorb fast typing. A real service
 * would debounce too.
 */
function AddressSuggestion({ address, edits, simulation, onChange, onSettle }: AddressSuggestionProps) {
  const s = useSuggestion<Address>({
    fetcher: (signal) => simulate(() => suggestAddress(address), simulation, signal),
    original: address,
    minConfidence: MIN_CONFIDENCE,
  });
  const sRef = useRef(s);
  sRef.current = s;

  const seenEdits = useRef(edits);
  useEffect(() => {
    if (edits === seenEdits.current) return;
    seenEdits.current = edits;
    if (sRef.current.state === "accepted") onSettle();
    else sRef.current.retry();
  }, [edits, onSettle]);

  return (
    <Suggestion<Address>
      variant="inline"
      density="comfortable"
      state={s.state}
      suggestion={s.suggestion}
      labels={copy.suggestion}
      renderValue={(value) => <AddressLine original={address} suggested={value} />}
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
  );
}
