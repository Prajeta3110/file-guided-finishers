import { describe, expect, it } from "vitest";
import { can } from "./permissions";
import { checkTransition } from "./booking-state";

describe("staff permissions", () => {
  it("only the owner can read business analytics", () => {
    expect(can(["admin"], "analytics.view")).toBe(true);
    for (const role of ["ops", "finance", "verification", "support", "staff"]) {
      expect(can([role], "analytics.view")).toBe(false);
    }
    expect(can([], "analytics.view")).toBe(false);
  });
  it("only Super Admin manages staff", () => {
    expect(can(["admin"], "team.manage")).toBe(true);
    expect(can(["ops", "finance", "verification", "support", "staff"], "team.manage")).toBe(false);
  });
  it("verification can approve drivers but not edit tariffs", () => {
    expect(can(["verification"], "drivers.manage")).toBe(true);
    expect(can(["verification"], "tariffs.manage")).toBe(false);
  });
  it("finance edits tariffs; ops can only view them", () => {
    expect(can(["finance"], "tariffs.manage")).toBe(true);
    expect(can(["ops"], "tariffs.manage")).toBe(false);
    expect(can(["ops"], "tariffs.view")).toBe(true);
  });
  it("support can view but not change bookings", () => {
    expect(can(["support"], "bookings.view")).toBe(true);
    expect(can(["support"], "bookings.manage")).toBe(false);
  });
  it("customers with no role get nothing", () => {
    expect(can([], "bookings.view")).toBe(false);
  });
});

describe("booking status changes", () => {
  it("can't mark a booking assigned without a driver", () => {
    expect(checkTransition("AWAITING_ASSIGNMENT", "ASSIGNED", false)).toBe("Assign a driver first.");
    expect(checkTransition("AWAITING_ASSIGNMENT", "ASSIGNED", true)).toBeNull();
  });
  it("completed and cancelled bookings are final", () => {
    expect(checkTransition("COMPLETED", "CANCELLED", true)).not.toBeNull();
    expect(checkTransition("CANCELLED", "REQUESTED", false)).not.toBeNull();
  });
  it("can't skip straight from requested to completed", () => {
    expect(checkTransition("REQUESTED", "COMPLETED", true)).not.toBeNull();
  });
});
