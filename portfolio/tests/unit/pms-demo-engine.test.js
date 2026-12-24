import { describe, expect, it } from "vitest";
import {
  addWalkIn,
  approveReassign,
  completeCheckIn,
  createInitialState,
  filterCounts,
  kpis,
  paletteItems,
  selectArrival,
  setFilter,
  visibleArrivals,
} from "@/lib/pmsDemo/engine";

describe("PMS demo engine", () => {
  it("filters the live queue by ready, dirty collisions and VIP", () => {
    const state = createInitialState();
    expect(visibleArrivals(state)).toHaveLength(7);
    expect(filterCounts(state)).toEqual({ all: 7, ready: 3, dirty: 2, vip: 2 });
    expect(visibleArrivals(setFilter(state, "dirty")).map((item) => item.guest)).toEqual([
      "Marcus Lindqvist",
      "Sofia Rossi",
    ]);
    expect(visibleArrivals(setFilter(state, "vip")).every((item) => item.vip)).toBe(true);
  });

  it("approves a dirty-room reassignment only after a human choice", () => {
    const selected = selectArrival(createInitialState(), "marcus");
    const next = approveReassign(selected);
    const marcus = next.arrivals.find((item) => item.id === "marcus");
    expect(marcus.room).toBe("312");
    expect(marcus.hk).toBe("Inspected");
    expect(kpis(next).dirty).toBe(1);
    expect(next.toast).toMatch(/reassigned to room 312/);
    expect(marcus.audit[0]).toMatch(/operator approval/);
  });

  it("completes check-in for an inspected arrival and updates pending KPIs", () => {
    const start = createInitialState();
    const next = completeCheckIn(start, "elena");
    const elena = next.arrivals.find((item) => item.id === "elena");
    expect(elena.checkedIn).toBe(true);
    expect(elena.hk).toBe("Checked In");
    expect(kpis(next).pending).toBe(kpis(start).pending - 1);
    expect(completeCheckIn(start, "marcus").arrivals.find((item) => item.id === "marcus").hk).toBe("Dirty");
  });

  it("searches the command palette across collisions, filters and guests", () => {
    const dirty = paletteItems(createInitialState(), "dirty");
    expect(dirty.some((item) => /Marcus Lindqvist/.test(item.label))).toBe(true);
    expect(dirty.some((item) => /Dirty collisions only/.test(item.label))).toBe(true);
    const added = addWalkIn(createInitialState(), { guest: "Noah Martin" });
    expect(added.arrivals).toHaveLength(8);
    expect(paletteItems(added, "noah")[0].label).toMatch(/Noah Martin/);
  });
});
