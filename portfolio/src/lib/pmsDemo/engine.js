const ALTERNATIVES = {
  "marcus": [
    { room: "312", type: "Deluxe King", floor: "Floor 3", inspected: "Inspected 14 min ago", note: "Same floor · Quiet wing", match: 98 },
    { room: "405", type: "Deluxe King", floor: "Floor 4", inspected: "Inspected 28 min ago", note: "Courtyard view · Late checkout compatible", match: 94 },
  ],
  "sofia": [
    { room: "410", type: "Junior Suite", floor: "Floor 4", inspected: "Inspected 9 min ago", note: "Same floor · City view", match: 97 },
    { room: "414", type: "Junior Suite", floor: "Floor 4", inspected: "Inspected 21 min ago", note: "High floor · Connecting option", match: 93 },
  ],
};

const CHANGE_ROOMS = [
  { room: "416", type: "Junior Suite", floor: "Floor 4", inspected: "Inspected 6 min ago", note: "Quiet wing · City view", match: 96 },
  { room: "318", type: "Deluxe King", floor: "Floor 3", inspected: "Inspected 18 min ago", note: "Late checkout compatible", match: 91 },
];

function arrival(partial) {
  return {
    vip: false,
    checkedIn: false,
    selectedRoom: null,
    audit: [],
    alternatives: [],
    checks: [
      ["Passport / ID verified", "Scanned via online pre-check-in · 13:41"],
      ["Card pre-auth €420", "Visa · authorized 13:42 · hold releases at checkout"],
      ["Keycard encoder ready · Desk 01", "2 keycards · valid until Dec 27, 12:00"],
      ["High floor · feather-free pillows", "Preference noted · housekeeping confirmed"],
    ],
    ...partial,
  };
}

export function createInitialState() {
  return {
    filter: "all",
    selectedId: "elena",
    query: "",
    paletteOpen: false,
    walkInOpen: false,
    changeOpen: false,
    toast: "",
    pendingBase: 12,
    inspectedBase: 9,
    arrivals: [
      arrival({
        id: "elena",
        guest: "Elena Morales",
        booking: "PMS-8492",
        nights: 3,
        stay: "Dec 24–27",
        party: "2 adults · VIP Gold · arriving 14:00",
        roomType: "Junior Suite",
        room: "402",
        floor: "Floor 4",
        hk: "Inspected",
        hkDetail: "12 min ago by Maria G.",
        segment: "VIP Gold",
        eta: "14:00",
        vip: true,
        assignment: "Pre-assigned at booking",
        roomDetail: "Floor 4 · King bed · City view · Quiet wing",
      }),
      arrival({
        id: "marcus",
        guest: "Marcus Lindqvist",
        booking: "PMS-8495",
        nights: 2,
        stay: "Dec 24–26",
        party: "Corporate · Nordvik AB · at the desk",
        roomType: "Deluxe King",
        room: "308",
        floor: "Floor 3",
        hk: "Dirty",
        hkDetail: "Housekeeping in progress on Floor 3. Guest is waiting at the desk.",
        segment: "Corporate",
        eta: "14:15",
        assignment: "Blocked · room not ready",
        roomDetail: "Floor 3 · Deluxe King · Est. 25 min",
        alternatives: ALTERNATIVES.marcus,
        selectedRoom: "312",
        checks: [],
      }),
      arrival({
        id: "claire",
        guest: "Claire Beaumont",
        booking: "PMS-8501",
        nights: 2,
        stay: "Dec 24–26",
        party: "2 adults · arriving 14:30",
        roomType: "Standard Queen",
        room: "214",
        floor: "Floor 2",
        hk: "Inspected",
        hkDetail: "18 min ago by Luis R.",
        segment: "Direct",
        eta: "14:30",
        assignment: "Pre-assigned at booking",
        roomDetail: "Floor 2 · Queen bed · Garden view",
      }),
      arrival({
        id: "kenji",
        guest: "Kenji Takahashi",
        booking: "PMS-8504",
        nights: 2,
        stay: "Dec 24–26",
        party: "2 adults · arriving 15:00",
        roomType: "Deluxe Twin",
        room: "315",
        floor: "Floor 3",
        hk: "Cleaning",
        hkDetail: "Housekeeping in progress · Est. ready in 25 min.",
        segment: "Loyalty",
        eta: "15:00",
        assignment: "Hold · cleaning in progress",
        roomDetail: "Floor 3 · Twin beds · City view",
        checks: [],
      }),
      arrival({
        id: "sofia",
        guest: "Sofia Rossi",
        booking: "PMS-8509",
        nights: 3,
        stay: "Dec 24–27",
        party: "2 adults · VIP · arriving 15:15",
        roomType: "Junior Suite",
        room: "408",
        floor: "Floor 4",
        hk: "Dirty",
        hkDetail: "Housekeeping queued on Floor 4. Guest is waiting at the desk.",
        segment: "VIP",
        eta: "15:15",
        vip: true,
        assignment: "Blocked · room not ready",
        roomDetail: "Floor 4 · Junior Suite · Est. 30 min",
        alternatives: ALTERNATIVES.sofia,
        selectedRoom: "410",
        checks: [],
      }),
      arrival({
        id: "david",
        guest: "David Chen",
        booking: "PMS-8512",
        nights: 2,
        stay: "Dec 24–26",
        party: "2 adults · arriving 15:30",
        roomType: "Standard Queen",
        room: "209",
        floor: "Floor 2",
        hk: "Inspected",
        hkDetail: "9 min ago by Maria G.",
        segment: "OTA",
        eta: "15:30",
        assignment: "Pre-assigned at booking",
        roomDetail: "Floor 2 · Queen bed · Courtyard view",
      }),
      arrival({
        id: "amelie",
        guest: "Amélie Laurent",
        booking: "PMS-8477",
        nights: 2,
        stay: "Dec 23–25",
        party: "2 adults · in house",
        roomType: "Deluxe King",
        room: "304",
        floor: "Floor 3",
        hk: "Checked In",
        hkDetail: "Checked in at 13:20.",
        segment: "Direct",
        eta: "13:20",
        checkedIn: true,
        assignment: "Checked in",
        roomDetail: "Floor 3 · King bed · City view",
        checks: [],
      }),
    ],
  };
}

export function visibleArrivals(state) {
  return state.arrivals.filter((item) => {
    if (state.filter === "ready") return item.hk === "Inspected" && !item.checkedIn;
    if (state.filter === "dirty") return item.hk === "Dirty";
    if (state.filter === "vip") return item.vip;
    return true;
  });
}

export function filterCounts(state) {
  return {
    all: state.arrivals.length,
    ready: state.arrivals.filter((item) => item.hk === "Inspected" && !item.checkedIn).length,
    dirty: state.arrivals.filter((item) => item.hk === "Dirty").length,
    vip: state.arrivals.filter((item) => item.vip).length,
  };
}

export function kpis(state) {
  const pending = state.pendingBase + state.arrivals.filter((item) => !item.checkedIn).length;
  const inspected = state.inspectedBase + state.arrivals.filter((item) => item.hk === "Inspected").length;
  const dirty = state.arrivals.filter((item) => item.hk === "Dirty");
  return {
    pending,
    checkedInToday: 8 + state.arrivals.filter((item) => item.checkedIn && item.id !== "amelie").length,
    inspected,
    cleaning: 2,
    dirty: dirty.length,
    dirtyRooms: dirty.map((item) => item.room).join(" and ") || "none",
    sla: "< 30s",
  };
}

export function selectedArrival(state) {
  return state.arrivals.find((item) => item.id === state.selectedId) || state.arrivals[0];
}

function updateArrival(state, id, patch) {
  return {
    ...state,
    arrivals: state.arrivals.map((item) => (item.id === id ? { ...item, ...patch } : item)),
  };
}

export function selectArrival(state, id) {
  return { ...state, selectedId: id, changeOpen: false };
}

export function setFilter(state, filter) {
  const next = { ...state, filter };
  const visible = visibleArrivals(next);
  if (!visible.some((item) => item.id === next.selectedId) && visible[0]) next.selectedId = visible[0].id;
  return next;
}

export function moveSelection(state, delta) {
  const visible = visibleArrivals(state);
  if (!visible.length) return state;
  const index = Math.max(0, visible.findIndex((item) => item.id === state.selectedId));
  const next = visible[(index + delta + visible.length) % visible.length];
  return selectArrival(state, next.id);
}

export function completeCheckIn(state, id = state.selectedId) {
  const current = state.arrivals.find((item) => item.id === id);
  if (!current || current.checkedIn || current.hk !== "Inspected") return state;
  return {
    ...updateArrival(state, id, {
      hk: "Checked In",
      checkedIn: true,
      assignment: "Checked in",
      hkDetail: `Checked in at ${stamp()}.`,
    }),
    toast: `${current.guest} checked in to room ${current.room}.`,
    changeOpen: false,
  };
}

export function chooseRoom(state, room) {
  return updateArrival(state, state.selectedId, { selectedRoom: room });
}

export function approveReassign(state, id = state.selectedId) {
  const current = state.arrivals.find((item) => item.id === id);
  if (!current || current.hk !== "Dirty" || !current.selectedRoom) return state;
  const choice = current.alternatives.find((item) => item.room === current.selectedRoom);
  if (!choice) return state;
  const time = stamp();
  return {
    ...updateArrival(state, id, {
      room: choice.room,
      floor: choice.floor,
      roomType: choice.type,
      hk: "Inspected",
      hkDetail: choice.inspected,
      assignment: "Reassigned with human approval",
      roomDetail: `${choice.floor} · ${choice.type} · ${choice.note}`,
      alternatives: [],
      selectedRoom: null,
      checks: [
        ["Passport / ID verified", "Scanned via online pre-check-in"],
        ["Card pre-auth confirmed", "Hold remains until checkout"],
        ["Keycard encoder ready · Desk 01", "Replacement stay dates unchanged"],
        ["Preference match confirmed", `${choice.match}% match · ${choice.note}`],
      ],
      audit: [...current.audit, `${time} · Suggested ${choice.room} from live housekeeping feed. Committed on operator approval.`],
    }),
    toast: `${current.guest} reassigned to room ${choice.room}.`,
  };
}

export function notifyHousekeeping(state, id = state.selectedId) {
  const current = state.arrivals.find((item) => item.id === id);
  if (!current) return state;
  return { ...state, toast: `Housekeeping notified for room ${current.room}.` };
}

export function changeRoom(state, room) {
  const current = selectedArrival(state);
  const choice = CHANGE_ROOMS.find((item) => item.room === room) || CHANGE_ROOMS[0];
  if (!current || current.checkedIn) return state;
  return {
    ...updateArrival(state, current.id, {
      room: choice.room,
      floor: choice.floor,
      roomType: choice.type,
      hk: "Inspected",
      hkDetail: choice.inspected,
      assignment: "Changed at the desk",
      roomDetail: `${choice.floor} · ${choice.type} · ${choice.note}`,
    }),
    changeOpen: false,
    toast: `${current.guest} moved to room ${choice.room}.`,
  };
}

export function addWalkIn(state, { guest, roomType = "Standard Queen" }) {
  const name = guest.trim();
  if (!name) return state;
  const id = `walkin-${state.arrivals.length + 1}`;
  const next = arrival({
    id,
    guest: name,
    booking: `PMS-90${state.arrivals.length}`,
    nights: 1,
    stay: "Dec 24–25",
    party: "Walk-in · at the desk",
    roomType,
    room: "118",
    floor: "Floor 1",
    hk: "Inspected",
    hkDetail: "Inspected 4 min ago by Luis R.",
    segment: "Walk-in",
    eta: "Now",
    assignment: "Assigned at walk-in",
    roomDetail: "Floor 1 · Queen bed · Street view",
  });
  return {
    ...state,
    arrivals: [...state.arrivals, next],
    selectedId: id,
    filter: "all",
    walkInOpen: false,
    toast: `${name} added to today’s arrivals.`,
  };
}

export function paletteItems(state, query = state.query) {
  const q = query.trim().toLowerCase();
  const collisions = state.arrivals.filter((item) => item.hk === "Dirty").map((item) => ({
    id: `collision-${item.id}`,
    group: `Urgent collisions · ${state.arrivals.filter((row) => row.hk === "Dirty").length}`,
    label: item.selectedRoom
      ? `${item.guest} · Rm ${item.room} · Dirty → Reassign to Rm ${item.selectedRoom} · Inspected`
      : `${item.guest} · Rm ${item.room} · Dirty → Inspect alternatives`,
    hint: item.id === "marcus" ? "↵" : "R",
    run: (current) => selectArrival(current, item.id),
  }));
  const guests = state.arrivals.map((item) => ({
    id: `guest-${item.id}`,
    group: "Guests",
    label: `${item.guest} · Rm ${item.room} · ${item.hk}`,
    hint: "↵",
    run: (current) => selectArrival(current, item.id),
  }));
  const filters = [
    { id: "filter-dirty", group: "Queue filters", label: `Filter: Dirty collisions only · ${filterCounts(state).dirty} arrivals`, hint: "G D", run: (current) => setFilter(current, "dirty") },
    { id: "filter-vip", group: "Queue filters", label: `Filter: VIP arrivals ready for check-in · ${filterCounts(state).vip} arrivals`, hint: "G V", run: (current) => setFilter(current, "vip") },
    { id: "filter-ready", group: "Queue filters", label: `Filter: Ready arrivals · ${filterCounts(state).ready} arrivals`, hint: "G R", run: (current) => setFilter(current, "ready") },
  ];
  const actions = [
    { id: "action-checkin", group: "Desk actions", label: "Complete check-in for selected arrival", hint: "↵", run: (current) => completeCheckIn(current) },
    { id: "action-keycard", group: "Desk actions", label: "Encode replacement keycard · Room 402 · Elena Morales", hint: "K", run: (current) => ({ ...selectArrival(current, "elena"), toast: "Replacement keycard encoded for room 402." }) },
    { id: "action-hk", group: "Desk actions", label: "Ping Housekeeping Supervisor · Floor 3", hint: "H", run: (current) => ({ ...current, toast: "Housekeeping supervisor pinged for Floor 3." }) },
    { id: "action-walkin", group: "Desk actions", label: "Add walk-in arrival", hint: "W", run: (current) => ({ ...current, walkInOpen: true }) },
  ];
  const all = [...collisions, ...filters, ...actions, ...guests];
  if (!q) return all.filter((item) => item.group !== "Guests");
  return all.filter((item) => `${item.label} ${item.group}`.toLowerCase().includes(q));
}

export function stamp(date = new Date()) {
  return date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}

export { CHANGE_ROOMS };
