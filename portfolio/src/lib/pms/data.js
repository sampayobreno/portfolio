export const ROOMS = [
  { id: "408", status: "Dirty", tier: "Classic", readyIn: null },
  { id: "412", status: "Ready", tier: "Classic", readyIn: 0 },
  { id: "314", status: "Inspected", tier: "Classic", readyIn: 12 },
  { id: "502", status: "Ready", tier: "Superior", readyIn: 0 },
  { id: "221", status: "Ready", tier: "Classic", readyIn: 0 },
  { id: "118", status: "Conflict", tier: "Classic", readyIn: null },
  { id: "607", status: "Ready", tier: "Suite", readyIn: 0 },
  { id: "330", status: "Dirty", tier: "Superior", readyIn: null },
  { id: "415", status: "Ready", tier: "Classic", readyIn: 0 },
  { id: "419", status: "Ready", tier: "Classic", readyIn: 0 },
];

const BASE_GUESTS = [
  { id: "A-1042", name: "Elena Varga", lang: "EN", tier: "VIP", eta: "14:10", room: "412", roomStatus: "Ready", payment: "ok" },
  { id: "A-1043", name: "Julien Moreau", lang: "FR", tier: "Loyalty", eta: "14:25", room: "221", roomStatus: "Ready", payment: "ok" },
  { id: "A-1044", name: "Sofia Alvarez", lang: "ES", tier: "Standard", eta: "14:40", room: "408", roomStatus: "Dirty", payment: "ok" },
  { id: "A-1045", name: "Rui Almeida", lang: "PT", tier: "Loyalty", eta: "15:00", room: "502", roomStatus: "Ready", payment: "ok" },
  { id: "A-1046", name: "Amira Benali", lang: "FR", tier: "Standard", eta: "15:15", room: "314", roomStatus: "Inspected", payment: "ok" },
  { id: "A-1047", name: "Jonas Keller", lang: "EN", tier: "VIP", eta: "15:30", room: "607", roomStatus: "Ready", payment: "ok" },
  { id: "A-1048", name: "Lucia Romero", lang: "ES", tier: "Standard", eta: "15:45", room: "118", roomStatus: "Conflict", payment: "ok" },
  { id: "A-1049", name: "Marta Costa", lang: "PT", tier: "Standard", eta: "16:00", room: "330", roomStatus: "Dirty", payment: "declined" },
];

export const SCENARIOS = {
  peak: { id: "peak", guests: BASE_GUESTS },
  dirty: {
    id: "dirty",
    guests: BASE_GUESTS.map((guest) => guest.id === "A-1044" ? { ...guest, room: "408", roomStatus: "Dirty" } : guest),
    focusId: "A-1044",
  },
  payment: {
    id: "payment",
    guests: BASE_GUESTS.map((guest) => guest.id === "A-1049" ? { ...guest, payment: "declined", room: "221", roomStatus: "Ready" } : guest),
    focusId: "A-1049",
  },
  empty: { id: "empty", guests: [] },
};

export const ALTERNATIVES = [
  { room: "415", status: "Ready", reason: "Same tier", detail: "Classic · Ready now · unassigned" },
  { room: "419", status: "Ready", reason: "Same tier", detail: "Classic · Ready now · unassigned" },
  { room: "314", status: "Inspected", reason: "Ready in 12m", detail: "Classic · Inspected, release in 12 min" },
];
