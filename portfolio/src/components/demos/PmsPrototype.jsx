"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CHANGE_ROOMS,
  addWalkIn,
  approveReassign,
  changeRoom,
  chooseRoom,
  completeCheckIn,
  createInitialState,
  filterCounts,
  kpis,
  moveSelection,
  notifyHousekeeping,
  paletteItems,
  selectArrival,
  selectedArrival,
  setFilter,
  visibleArrivals,
} from "@/lib/pmsDemo/engine";
import { FIGMA_FRAMES } from "@/lib/site";
import styles from "./PmsPrototype.module.css";

const FILTERS = [
  ["all", "All"],
  ["ready", "Ready"],
  ["dirty", "Dirty collisions"],
  ["vip", "VIP"],
];

export function PmsPrototype() {
  const [state, setState] = useState(createInitialState);
  const [paletteIndex, setPaletteIndex] = useState(0);
  const paletteInput = useRef(null);
  const walkInName = useRef(null);
  const visible = visibleArrivals(state);
  const current = selectedArrival(state);
  const counts = filterCounts(state);
  const metrics = kpis(state);
  const commands = useMemo(() => paletteItems(state), [state]);

  useEffect(() => {
    if (!state.toast) return undefined;
    const timer = window.setTimeout(() => setState((value) => ({ ...value, toast: "" })), 2800);
    return () => window.clearTimeout(timer);
  }, [state.toast]);

  useEffect(() => {
    if (state.paletteOpen) paletteInput.current?.focus();
  }, [state.paletteOpen]);

  useEffect(() => {
    if (state.walkInOpen) walkInName.current?.focus();
  }, [state.walkInOpen]);

  useEffect(() => {
    const onKey = (event) => {
      const meta = event.metaKey || event.ctrlKey;
      if (meta && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setState((value) => ({ ...value, paletteOpen: !value.paletteOpen, query: "" }));
        setPaletteIndex(0);
        return;
      }
      if (event.key === "Escape") {
        setState((value) => ({ ...value, paletteOpen: false, walkInOpen: false, changeOpen: false, query: "" }));
        return;
      }
      if (state.paletteOpen) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          setPaletteIndex((value) => Math.min(commands.length - 1, value + 1));
        }
        if (event.key === "ArrowUp") {
          event.preventDefault();
          setPaletteIndex((value) => Math.max(0, value - 1));
        }
        if (event.key === "Enter") {
          event.preventDefault();
          const command = commands[paletteIndex];
          if (command) {
            setState((value) => ({ ...command.run(value), paletteOpen: false, query: "" }));
            setPaletteIndex(0);
          }
        }
        return;
      }
      if (state.walkInOpen || event.target instanceof HTMLInputElement) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setState((value) => moveSelection(value, 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setState((value) => moveSelection(value, -1));
      }
      if (event.key === "Enter") {
        event.preventDefault();
        setState((value) => (selectedArrival(value).hk === "Dirty" ? approveReassign(value) : completeCheckIn(value)));
      }
      if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        setState((value) => ({ ...value, changeOpen: selectedArrival(value).hk !== "Dirty" }));
        if (selectedArrival(state).hk === "Dirty") setState((value) => approveReassign(value));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [commands, paletteIndex, state]);

  const reset = () => {
    setState(createInitialState());
    setPaletteIndex(0);
  };

  return (
    <div className={styles.app}>
      <div className={styles.utility}>
        <Link href="/work/pms-check-in">← Back to case study</Link>
        <a href={FIGMA_FRAMES.desk} target="_blank" rel="noopener noreferrer">Figma ↗</a>
        <button type="button" onClick={reset}>Reset demo</button>
      </div>

      <div className={styles.shell}>
        <aside className={styles.sidebar}>
          <div className={styles.brand}>
            <span className={styles.mark}>R</span>
            <div>
              <strong>Relay PMS</strong>
              <p>Property operations</p>
            </div>
          </div>
          <div className={styles.hotel}>
            <strong>Hotel Valencia Centro</strong>
            <p>Afternoon shift · Front desk</p>
          </div>
          <p className={styles.navLabel}>Operations</p>
          <nav>
            <span className={styles.navActive}>Arrivals <b>{counts.all}</b></span>
            <span>Room Rack</span>
            <span>Housekeeping <b>{counts.dirty}</b></span>
            <span>Folios</span>
            <span>Shift Handover <b>3</b></span>
          </nav>
          <div className={styles.shift}>
            <p>Shift 14:00 – 22:00</p>
            <p>Handover notes updated 13:52</p>
          </div>
          <div className={styles.user}>
            <span>BS</span>
            <div>
              <strong>Breno S.</strong>
              <p>Front Desk</p>
            </div>
          </div>
        </aside>

        <section className={styles.main}>
          <header className={styles.top}>
            <h1>Today’s Arrivals <span>· Dec 24</span></h1>
            <div className={styles.topActions}>
              <button type="button" className={styles.search} onClick={() => setState((value) => ({ ...value, paletteOpen: true, query: "" }))}>
                Search guests, rooms <kbd>⌘K</kbd>
              </button>
              <button type="button" className={styles.walkin} onClick={() => setState((value) => ({ ...value, walkInOpen: true }))}>+ Walk-in</button>
            </div>
          </header>

          <div className={styles.kpis}>
            <article>
              <p>Pending arrivals</p>
              <strong>{metrics.pending}</strong>
              <span>of 26 today · {metrics.checkedInToday} checked in</span>
            </article>
            <article>
              <p>Rooms inspected</p>
              <strong>{metrics.inspected}<small>/14</small></strong>
              <span>{metrics.cleaning} in cleaning · Floor 3</span>
            </article>
            <article>
              <p>Dirty collisions</p>
              <strong>{metrics.dirty}</strong>
              <span>{metrics.dirty ? `Rooms ${metrics.dirtyRooms}` : "No open collisions"}</span>
            </article>
            <article>
              <p>Queue SLA</p>
              <strong>{metrics.sla}</strong>
              <span>Median today 26s · 94% within SLA</span>
            </article>
          </div>

          <div className={styles.filters}>
            <div>
              {FILTERS.map(([id, label]) => (
                <button key={id} type="button" className={state.filter === id ? styles.filterOn : undefined} onClick={() => setState((value) => setFilter(value, id))}>
                  {label} {counts[id]}
                </button>
              ))}
            </div>
            <p>Last housekeeping sync 13:58 · live</p>
          </div>

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Guest</th>
                  <th>Room type</th>
                  <th>Room</th>
                  <th>Housekeeping</th>
                  <th>Segment</th>
                  <th>ETA</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <tr
                    key={item.id}
                    className={`${item.id === current.id ? styles.rowOn : ""} ${item.hk === "Dirty" ? styles.rowDirty : ""}`}
                    onClick={() => setState((value) => selectArrival(value, item.id))}
                  >
                    <td>
                      <strong>{item.guest}{item.vip ? " ★" : ""}</strong>
                      <span>{item.booking} · {item.nights} nights</span>
                    </td>
                    <td>{item.roomType}</td>
                    <td>
                      <strong>{item.room}</strong>
                      <span>{item.floor}</span>
                    </td>
                    <td><i className={styles[`dot${item.hk.replace(" ", "")}`]} /> {item.hk}</td>
                    <td>{item.segment}</td>
                    <td>{item.eta}</td>
                    <td className={styles.action}>{item.checkedIn ? "Done" : item.hk === "Dirty" ? "Resolve" : item.hk === "Cleaning" ? "Hold" : "Check in"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={styles.tableFoot}>Showing {visible.length} of {metrics.pending} arrivals · sorted by ETA <span>↑ ↓ Navigate · ↵ Open · R Change room</span></p>
          </div>
        </section>

        <aside className={styles.inspector}>
          <header>
            <p>{current.hk === "Dirty" ? "Guest inspector · Collision recovery" : "Guest inspector"}</p>
          </header>
          <h2>{current.guest}</h2>
          <p className={styles.meta}>{current.booking} · {current.nights} nights · {current.stay}</p>
          <p className={styles.meta}>{current.party}</p>

          {current.hk === "Dirty" ? (
            <>
              <div className={styles.notice}>
                <strong>Room {current.room} is Dirty · Est. 25 min</strong>
                <p>{current.hkDetail}</p>
              </div>
              <div className={styles.assistHead}>
                <strong>Assisted reassignment</strong>
                <span>Human approval required</span>
              </div>
              <div className={styles.choices} role="radiogroup" aria-label="Assisted reassignment">
                {current.alternatives.map((choice) => (
                  <button
                    key={choice.room}
                    type="button"
                    role="radio"
                    aria-checked={current.selectedRoom === choice.room}
                    className={current.selectedRoom === choice.room ? styles.choiceOn : undefined}
                    onClick={() => setState((value) => chooseRoom(value, choice.room))}
                  >
                    <strong>Room {choice.room} · {choice.type} · {choice.floor}</strong>
                    <span>{choice.inspected} · {choice.note}</span>
                    <b>{choice.match}% match</b>
                  </button>
                ))}
              </div>
              <button type="button" className={styles.primary} onClick={() => setState((value) => approveReassign(value))}>
                Approve & Reassign to {current.selectedRoom} ↵
              </button>
              <button type="button" className={styles.secondary} onClick={() => setState((value) => notifyHousekeeping(value))}>Notify Housekeeping</button>
              <p className={styles.audit}>{current.audit[0] || "Audit · Suggested from live housekeeping feed. Committed only on operator approval."}</p>
            </>
          ) : (
            <>
              <p className={styles.blockLabel}>Assigned room <span>{current.assignment}</span></p>
              <h3>Room {current.room} · {current.roomType}</h3>
              <p className={styles.meta}>{current.roomDetail}</p>
              <p className={styles.ready}><i className={styles[`dot${current.hk.replace(" ", "")}`]} /> {current.hk} · {current.hkDetail}</p>
              {current.checks.length > 0 && (
                <>
                  <p className={styles.blockLabel}>Pre-check-in <span>4 of 4 ready</span></p>
                  <ul className={styles.checks}>
                    {current.checks.map(([title, detail]) => (
                      <li key={title}><strong><span aria-hidden="true">✓</span> {title}</strong><span>{detail}</span></li>
                    ))}
                  </ul>
                </>
              )}
              {!current.checkedIn && current.hk === "Inspected" && (
                <button type="button" className={styles.primary} onClick={() => setState((value) => completeCheckIn(value))}>Complete Check-in ↵</button>
              )}
              {!current.checkedIn && (
                <button type="button" className={styles.linkBtn} onClick={() => setState((value) => ({ ...value, changeOpen: true }))}>Change room R</button>
              )}
              {current.checkedIn && <p className={styles.audit}>Stay is in house. Queue actions are closed for this arrival.</p>}
            </>
          )}
        </aside>
      </div>

      {state.changeOpen && (
        <div className={styles.overlay} onClick={() => setState((value) => ({ ...value, changeOpen: false }))}>
          <div className={styles.sheet} role="dialog" aria-labelledby="change-room-title" onClick={(event) => event.stopPropagation()}>
            <h2 id="change-room-title">Change room</h2>
            {CHANGE_ROOMS.map((choice) => (
              <button key={choice.room} type="button" onClick={() => setState((value) => changeRoom(value, choice.room))}>
                Room {choice.room} · {choice.type} · {choice.match}% match
              </button>
            ))}
          </div>
        </div>
      )}

      {state.walkInOpen && (
        <div className={styles.overlay} onClick={() => setState((value) => ({ ...value, walkInOpen: false }))}>
          <form
            className={styles.sheet}
            role="dialog"
            aria-labelledby="walkin-title"
            onClick={(event) => event.stopPropagation()}
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              setState((value) => addWalkIn(value, { guest: String(data.get("guest") || ""), roomType: String(data.get("roomType") || "Standard Queen") }));
            }}
          >
            <h2 id="walkin-title">Add walk-in</h2>
            <label>Guest name<input ref={walkInName} name="guest" required /></label>
            <label>Room type
              <select name="roomType" defaultValue="Standard Queen">
                <option>Standard Queen</option>
                <option>Deluxe King</option>
                <option>Junior Suite</option>
              </select>
            </label>
            <button type="submit" className={styles.primary}>Add to queue</button>
          </form>
        </div>
      )}

      {state.paletteOpen && (
        <div className={styles.overlay} onClick={() => setState((value) => ({ ...value, paletteOpen: false, query: "" }))}>
          <div className={styles.palette} role="dialog" aria-label="Command palette" onClick={(event) => event.stopPropagation()}>
            <div className={styles.paletteSearch}>
              <input
                ref={paletteInput}
                value={state.query}
                onChange={(event) => {
                  setPaletteIndex(0);
                  setState((value) => ({ ...value, query: event.target.value }));
                }}
                placeholder="Search guests, rooms, actions"
                aria-label="Search guests, rooms, actions"
              />
              <span>Arrivals · Front desk</span>
            </div>
            <ul>
              {commands.map((command, index) => (
                <li key={command.id}>
                  {index === 0 || commands[index - 1].group !== command.group ? <p>{command.group}</p> : null}
                  <button
                    type="button"
                    className={index === paletteIndex ? styles.paletteOn : undefined}
                    onMouseEnter={() => setPaletteIndex(index)}
                    onClick={() => {
                      setState((value) => ({ ...command.run(value), paletteOpen: false, query: "" }));
                      setPaletteIndex(0);
                    }}
                  >
                    <span>{command.label}</span>
                    <kbd>{command.hint}</kbd>
                  </button>
                </li>
              ))}
            </ul>
            <footer>Relay PMS · ⌘K <span>↑ ↓ Navigate · ↵ Confirm · Esc Close</span></footer>
          </div>
        </div>
      )}

      {state.toast && <div className={styles.toast} role="status">{state.toast}</div>}
    </div>
  );
}
