/** Normalize slot/vehicle IDs so map lookups always match */
export function normalizeId(id) {
  const n = Number(id);
  return Number.isNaN(n) ? id : n;
}

export function normalizeStatus(status) {
  return (status || "").toString().trim().toLowerCase();
}

export function isSlotStatusAvailable(slot) {
  const s = normalizeStatus(slot?.status ?? slot?.Status);
  return s === "available" || s === "free" || s === "open" || s === "avalible";
}

/** A record is active only if the vehicle has not exited yet */
export function isRecordActive(record) {
  if (!record) return false;

  const status = normalizeStatus(record.status ?? record.Status);
  if (status === "exited" || status === "exit" || status === "completed") {
    return false;
  }

  const exitTime = record.exitTime ?? record.ExitTime;
  if (!exitTime) return true;

  const exit = new Date(exitTime);
  if (Number.isNaN(exit.getTime())) return true;
  // Treat SQL Server default/min dates as "no real exit"
  if (exit.getFullYear() < 2000) return true;

  return false;
}

/** Active parking records keyed by slotID */
export function getActiveRecordsBySlot(records) {
  const map = {};
  (records || [])
    .filter(isRecordActive)
    .forEach((r) => {
      map[normalizeId(r.slotID ?? r.SlotID)] = r;
    });
  return map;
}

/** Active parking records keyed by vehicleID */
export function getActiveRecordsByVehicle(records) {
  const map = {};
  (records || [])
    .filter(isRecordActive)
    .forEach((r) => {
      map[normalizeId(r.vehicleID ?? r.VehicleID)] = r;
    });
  return map;
}

export function isSlotTrulyAvailable(slot, activeBySlot) {
  if (!slot) return false;
  const slotId = normalizeId(slot.slotID ?? slot.SlotID);
  const blocked = Boolean(activeBySlot[slotId]);
  return isSlotStatusAvailable(slot) && !blocked;
}

export function isVehicleAvailable(vehicleId, activeByVehicle) {
  return !activeByVehicle[normalizeId(vehicleId)];
}

/** Slots that look available by status but are blocked by an active record */
export function getSyncConflictSlots(slots, activeBySlot) {
  return (slots || []).filter(
    (s) => isSlotStatusAvailable(s) && activeBySlot[normalizeId(s.slotID ?? s.SlotID)]
  );
}
