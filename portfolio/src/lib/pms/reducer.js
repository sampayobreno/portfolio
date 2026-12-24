import { ALTERNATIVES, SCENARIOS } from "./data";

export const STATES = [
  "Arriving",
  "Room Check",
  "Dirty Collision",
  "AI Proposal / Manual Pick",
  "Pre-Auth Check",
  "Fallback Payment",
  "Checked In",
];

export function createDeskState(scenarioId = "peak") {
  const scenario = SCENARIOS[scenarioId] || SCENARIOS.peak;
  const guests = scenario.guests.map((guest) => ({ ...guest, checkedIn: false }));
  const focusId = scenario.focusId || guests[0]?.id || null;
  return {
    scenarioId,
    guests,
    selectedId: focusId,
    deskState: guests.length ? "Arriving" : "Checked In",
    mode: "desk",
    proposalOpen: false,
    paymentFallback: false,
    announcement: guests.length ? "Peak shift loaded. Synthetic arrivals only." : "Queue cleared.",
    lastKey: "",
    keystrokes: 0,
  };
}

function selectedGuest(state) {
  return state.guests.find((guest) => guest.id === state.selectedId) || null;
}

export function deskReducer(state, action) {
  const guest = selectedGuest(state);
  switch (action.type) {
    case "SCENARIO":
      return createDeskState(action.scenarioId);
    case "MODE":
      return { ...state, mode: action.mode, announcement: action.mode === "legacy" ? "Legacy modal chain simulation." : "Single-surface desk." };
    case "SELECT":
      return { ...state, selectedId: action.id, deskState: "Room Check", proposalOpen: false, paymentFallback: false, announcement: `Selected ${action.id}.` };
    case "MOVE": {
      if (!state.guests.length) return state;
      const index = Math.max(0, state.guests.findIndex((item) => item.id === state.selectedId));
      const next = state.guests[(index + action.delta + state.guests.length) % state.guests.length];
      return { ...state, selectedId: next.id, deskState: "Room Check", proposalOpen: false, announcement: `Selected ${next.name}.` };
    }
    case "INSPECT": {
      if (!guest) return state;
      if (guest.roomStatus === "Dirty" || guest.roomStatus === "Conflict") {
        return { ...state, deskState: "Dirty Collision", proposalOpen: true, announcement: `Room ${guest.room} is ${guest.roomStatus}. Choose a recovery path.` };
      }
      if (guest.payment === "declined") {
        return { ...state, deskState: "Pre-Auth Check", paymentFallback: true, announcement: "Pre-authorisation declined. Draft kept." };
      }
      return { ...state, deskState: "Pre-Auth Check", announcement: `Room ${guest.room} is ready. Confirm check-in.` };
    }
    case "PROPOSE":
      return { ...state, deskState: "AI Proposal / Manual Pick", proposalOpen: true, announcement: "Three deterministic alternatives. Human approval required." };
    case "ASSIGN": {
      if (!guest) return state;
      const taken = state.guests.some((item) => item.id !== guest.id && item.room === action.room);
      if (taken) {
        return { ...state, announcement: `Room ${action.room} is already held by another arrival.` };
      }
      const guests = state.guests.map((item) => item.id === guest.id ? { ...item, room: action.room, roomStatus: "Ready" } : item);
      return { ...state, guests, deskState: "Pre-Auth Check", proposalOpen: false, announcement: `Room ${action.room} assigned after human approval.` };
    }
    case "FALLBACK":
      return { ...state, deskState: "Fallback Payment", paymentFallback: true, announcement: "Fallback payment opened. Arrival draft preserved." };
    case "CONFIRM": {
      if (!guest) return state;
      if (guest.roomStatus === "Dirty" || guest.roomStatus === "Conflict") {
        return deskReducer(state, { type: "INSPECT" });
      }
      if (guest.payment === "declined" && state.deskState !== "Fallback Payment") {
        return { ...state, deskState: "Pre-Auth Check", paymentFallback: true, announcement: "Pre-authorisation declined. Use fallback payment." };
      }
      const guests = state.guests.filter((item) => item.id !== guest.id);
      return {
        ...state,
        guests,
        selectedId: guests[0]?.id || null,
        deskState: guests.length ? "Arriving" : "Checked In",
        proposalOpen: false,
        paymentFallback: false,
        announcement: `${guest.name} checked in. Queue ${guests.length ? "continues" : "cleared"}.`,
      };
    }
    case "KEY":
      return { ...state, lastKey: action.key, keystrokes: state.keystrokes + 1 };
    case "DISMISS":
      return { ...state, proposalOpen: false, paymentFallback: false, announcement: "Panel closed. Focus returned to the queue." };
    default:
      return state;
  }
}

export { ALTERNATIVES };
