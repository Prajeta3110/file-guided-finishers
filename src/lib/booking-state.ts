// Allowed booking status changes. Anything not listed is rejected server-side.
export const BOOKING_TRANSITIONS: Record<string, string[]> = {
  REQUESTED: ["AWAITING_ASSIGNMENT", "NO_DRIVER_AVAILABLE", "CANCELLED"],
  AWAITING_ASSIGNMENT: ["ASSIGNED", "NO_DRIVER_AVAILABLE", "CANCELLED"],
  NO_DRIVER_AVAILABLE: ["AWAITING_ASSIGNMENT", "CANCELLED"],
  ASSIGNED: ["ACCEPTED", "AWAITING_ASSIGNMENT", "CANCELLED"],
  ACCEPTED: ["DRIVER_ARRIVED", "AWAITING_ASSIGNMENT", "CANCELLED"],
  DRIVER_ARRIVED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

/** Statuses that require a driver to be attached to the booking. */
export const NEEDS_DRIVER = ["ASSIGNED", "ACCEPTED", "DRIVER_ARRIVED", "IN_PROGRESS", "COMPLETED"];

export function canTransition(from: string, to: string) {
  return (BOOKING_TRANSITIONS[from] ?? []).includes(to);
}

export function checkTransition(from: string, to: string, hasDriver: boolean): string | null {
  if (!canTransition(from, to)) return `A booking can't move from ${from} to ${to}.`;
  if (NEEDS_DRIVER.includes(to) && !hasDriver) return "Assign a driver first.";
  return null;
}
