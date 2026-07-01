import { useEffect, useState } from "react";
import { X, Car, User, Phone } from "lucide-react";
import {
  vehiclesApi,
  recordsApi,
  slotsApi,
  getErrorMessage,
} from "../api/client";
import FormField from "./FormField";
import {
  validateRequired,
  validatePhone,
  validateDateTime,
  collectErrors,
  hasErrors,
} from "../utils/validation";
import {
  getActiveRecordsBySlot,
  getActiveRecordsByVehicle,
  isSlotTrulyAvailable,
  isVehicleAvailable,
} from "../utils/parkingUtils";

const inputClass =
  "w-full border border-slate-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

export default function AllotSlotModal({ slot, onClose, onSuccess }) {
  const [mode, setMode] = useState("existing");
  const [vehicles, setVehicles] = useState([]);
  const [vehicleID, setVehicleID] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [entryTime, setEntryTime] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [activeBySlot, setActiveBySlot] = useState({});
  const [activeByVehicle, setActiveByVehicle] = useState({});
  const [currentSlot, setCurrentSlot] = useState(slot);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [vehiclesRes, recordsRes, slotsRes] = await Promise.all([
          vehiclesApi.getAll(),
          recordsApi.getAll(),
          slotsApi.getAll(),
        ]);

        const bySlot = getActiveRecordsBySlot(recordsRes.data);
        const byVehicle = getActiveRecordsByVehicle(recordsRes.data);
        const freshSlot =
          slotsRes.data.find((s) => (s.slotID ?? s.SlotID) === (slot.slotID ?? slot.SlotID)) || slot;

        setVehicles(vehiclesRes.data);
        setActiveBySlot(bySlot);
        setActiveByVehicle(byVehicle);
        setCurrentSlot(freshSlot);

        if (!isSlotTrulyAvailable(freshSlot, bySlot)) {
          setLoadError(
            "This slot is no longer available. It may already have an active parking record. Please close and refresh."
          );
        }
      } catch {
        setLoadError("Unable to load data. Please try again.");
      } finally {
        setChecking(false);
      }
    }
    load();
  }, [slot]);

  const availableVehicles = vehicles.filter((v) =>
    isVehicleAvailable(v.vehicleID ?? v.VehicleID, activeByVehicle)
  );

  const validate = () => {
    const fieldErrors = collectErrors({
      entryTime: validateDateTime(entryTime, "Parking date"),
    });

    if (mode === "existing") {
      const vehicleErr = validateRequired(vehicleID, "Vehicle");
      if (vehicleErr) fieldErrors.vehicleID = vehicleErr;
      else if (!isVehicleAvailable(vehicleID, activeByVehicle)) {
        fieldErrors.vehicleID =
          "This vehicle already has an active parking record.";
      }
    } else {
      Object.assign(
        fieldErrors,
        collectErrors({
          plateNumber: validateRequired(plateNumber, "Plate number"),
          vehicleType: validateRequired(vehicleType, "Vehicle type"),
          ownerName: validateRequired(ownerName, "Owner name"),
          phone: validatePhone(phone),
        })
      );
    }

    if (!isSlotTrulyAvailable(currentSlot, activeBySlot)) {
      fieldErrors.form =
        "This slot is no longer available. Please refresh and choose another slot.";
    }

    setErrors(fieldErrors);
    return !hasErrors(fieldErrors);
  };

  const verifySlotBeforeSubmit = async () => {
    const [recordsRes, slotsRes] = await Promise.all([
      recordsApi.getAll(),
      slotsApi.getAll(),
    ]);
    const bySlot = getActiveRecordsBySlot(recordsRes.data);
    const freshSlot =
      slotsRes.data.find((s) => (s.slotID ?? s.SlotID) === (slot.slotID ?? slot.SlotID)) || currentSlot;

    if (!isSlotTrulyAvailable(freshSlot, bySlot)) {
      throw new Error("SLOT_UNAVAILABLE");
    }
    return { bySlot, byVehicle: getActiveRecordsByVehicle(recordsRes.data) };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setErrors({});
    try {
      const { byVehicle } = await verifySlotBeforeSubmit();

      let resolvedVehicleId = Number(vehicleID);

      if (mode === "new") {
        const vehicleRes = await vehiclesApi.create({
          plateNumber: plateNumber.trim(),
          vehicleType,
          ownerName: ownerName.trim(),
          phone: phone.trim(),
        });
        resolvedVehicleId =
          vehicleRes.data?.vehicleID ?? vehicleRes.data?.VehicleID ?? vehicleRes.data?.id ?? vehicleRes.data?.Id ?? vehicleRes.data;
        if (!resolvedVehicleId || Number.isNaN(Number(resolvedVehicleId))) {
          const all = await vehiclesApi.getAll();
          const created = all.data.find(
            (v) => (v.plateNumber ?? v.PlateNumber) === plateNumber.trim()
          );
          resolvedVehicleId = created?.vehicleID ?? created?.VehicleID;
        }
      }

      if (!isVehicleAvailable(resolvedVehicleId, byVehicle)) {
        setErrors({
          vehicleID:
            "This vehicle already has an active parking record. Exit it first.",
        });
        return;
      }

      await recordsApi.create({
        vehicleID: Number(resolvedVehicleId),
        slotID: currentSlot.slotID ?? currentSlot.SlotID,
        entryTime: new Date(entryTime).toISOString(),
        exitTime: null,
      });

      try {
        const sId = currentSlot.slotID ?? currentSlot.SlotID;
        await slotsApi.update(sId, {
          slotID: sId,
          slotNumber: currentSlot.slotNumber ?? currentSlot.SlotNumber,
          status: "Occupied",
        });
      } catch {
        // Backend may already update slot status when creating a record
      }

      onSuccess();
      onClose();
    } catch (err) {
      if (err?.message === "SLOT_UNAVAILABLE") {
        setErrors({
          form:
            "This slot was just taken. Please refresh the page and choose another slot.",
        });
      } else {
        setErrors({ form: getErrorMessage(err) });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const slotUnavailable = !isSlotTrulyAvailable(currentSlot, activeBySlot);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              Assign Vehicle to Slot
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Slot <span className="font-semibold">{currentSlot.slotNumber ?? currentSlot.SlotNumber}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 text-slate-500"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {checking && (
            <div className="text-sm text-slate-500 text-center py-2">
              Checking slot availability...
            </div>
          )}
          {loadError && (
            <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm">
              {loadError}
            </div>
          )}
          {errors.form && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {errors.form}
            </div>
          )}

          <div className="flex rounded-lg overflow-hidden border border-slate-200">
            <button
              type="button"
              onClick={() => setMode("existing")}
              className={`flex-1 py-2.5 text-sm font-medium transition ${
                mode === "existing"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              Existing Vehicle
            </button>
            <button
              type="button"
              onClick={() => setMode("new")}
              className={`flex-1 py-2.5 text-sm font-medium transition ${
                mode === "new"
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              New Vehicle
            </button>
          </div>

          {mode === "existing" ? (
            <FormField label="Select Vehicle" required error={errors.vehicleID}>
              <select
                value={vehicleID}
                onChange={(e) => setVehicleID(e.target.value)}
                className={inputClass}
                disabled={slotUnavailable}
              >
                <option value="">Choose a vehicle...</option>
                {availableVehicles.map((v) => {
                  const vId = v.vehicleID ?? v.VehicleID;
                  return (
                    <option key={vId} value={vId}>
                      {v.plateNumber ?? v.PlateNumber} — {v.ownerName ?? v.OwnerName} ({v.vehicleType ?? v.VehicleType})
                    </option>
                  );
                })}
              </select>
              {availableVehicles.length === 0 && !checking && (
                <p className="text-xs text-amber-600 mt-1">
                  All vehicles are currently parked. Add a new vehicle or exit an
                  existing record first.
                </p>
              )}
            </FormField>
          ) : (
            <>
              <FormField label="Plate Number" required error={errors.plateNumber}>
                <div className="relative">
                  <Car className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input
                    type="text"
                    value={plateNumber}
                    onChange={(e) => setPlateNumber(e.target.value)}
                    className={`${inputClass} pl-10`}
                    placeholder="e.g. ABC-1234"
                    disabled={slotUnavailable}
                  />
                </div>
              </FormField>
              <FormField label="Vehicle Type" required error={errors.vehicleType}>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className={inputClass}
                  disabled={slotUnavailable}
                >
                  <option value="">Select type...</option>
                  <option>Car</option>
                  <option>Bus</option>
                  <option>Truck</option>
                  <option>Motorcycle</option>
                </select>
              </FormField>
              <FormField label="Owner Name" required error={errors.ownerName}>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input
                    type="text"
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className={`${inputClass} pl-10`}
                    placeholder="Owner full name"
                    disabled={slotUnavailable}
                  />
                </div>
              </FormField>
              <FormField label="Phone" required error={errors.phone}>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-slate-400" size={18} />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`${inputClass} pl-10`}
                    placeholder="Contact number"
                    disabled={slotUnavailable}
                  />
                </div>
              </FormField>
            </>
          )}

          <FormField
            label="Parking Date & Time"
            required
            error={errors.entryTime}
            hint="When the vehicle enters the parking slot"
          >
            <input
              type="datetime-local"
              value={entryTime}
              onChange={(e) => setEntryTime(e.target.value)}
              className={inputClass}
              disabled={slotUnavailable}
            />
          </FormField>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-medium hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || slotUnavailable || checking}
              className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting ? "Assigning..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
