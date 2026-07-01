import { useState } from "react";
import { ParkingCircle } from "lucide-react";
import FormField from "./FormField";
import { vehiclesApi, recordsApi, getErrorMessage } from "../api/client";
import {
  validateRequired,
  validatePhone,
  collectErrors,
  hasErrors,
} from "../utils/validation";

const inputClass =
  "border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 flex-1 min-w-[120px]";

export default function ParkingActions({ onSuccess }) {
  const [plateNumber, setPlateNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [recordId, setRecordId] = useState("");
  const [entryErrors, setEntryErrors] = useState({});
  const [exitErrors, setExitErrors] = useState({});
  const [entrySubmitting, setEntrySubmitting] = useState(false);
  const [exitSubmitting, setExitSubmitting] = useState(false);

  const validateEntry = () => {
    const fieldErrors = collectErrors({
      plateNumber: validateRequired(plateNumber, "Plate number"),
      vehicleType: validateRequired(vehicleType, "Vehicle type"),
      ownerName: validateRequired(ownerName, "Owner name"),
      phone: validatePhone(phone),
    });
    setEntryErrors(fieldErrors);
    return !hasErrors(fieldErrors);
  };

  const handleEntry = async () => {
    if (!validateEntry()) return;

    setEntrySubmitting(true);
    try {
      await vehiclesApi.create({
        plateNumber: plateNumber.trim(),
        vehicleType,
        ownerName: ownerName.trim(),
        phone: phone.trim(),
      });

      setPlateNumber("");
      setVehicleType("");
      setOwnerName("");
      setPhone("");
      setEntryErrors({});
      onSuccess?.();
    } catch (err) {
      setEntryErrors({ form: getErrorMessage(err) });
    } finally {
      setEntrySubmitting(false);
    }
  };

  const handleExit = async () => {
    const fieldErrors = collectErrors({
      recordId: validateRequired(recordId, "Record ID"),
    });
    setExitErrors(fieldErrors);
    if (hasErrors(fieldErrors)) return;

    setExitSubmitting(true);
    try {
      await recordsApi.exit(Number(recordId));

      setRecordId("");
      setExitErrors({});
      alert("Vehicle exited successfully.");
      onSuccess?.();
    } catch (err) {
      setExitErrors({ form: getErrorMessage(err) });
    } finally {
      setExitSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-6">
      <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
        <ParkingCircle size={22} className="text-blue-600" />
        Quick Parking Actions
      </h2>

      <div className="space-y-3">
        <p className="text-sm font-semibold text-slate-600">Vehicle Entry</p>
        {entryErrors.form && (
          <p className="text-sm text-red-600">{entryErrors.form}</p>
        )}
        <div className="flex flex-wrap gap-3">
          <FormField error={entryErrors.plateNumber}>
            <input
              placeholder="Plate Number"
              value={plateNumber}
              onChange={(e) => setPlateNumber(e.target.value)}
              className={inputClass}
            />
          </FormField>
          <FormField error={entryErrors.vehicleType}>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className={inputClass}
            >
              <option value="">Type</option>
              <option>Car</option>
              <option>Bus</option>
              <option>Truck</option>
              <option>Motorcycle</option>
            </select>
          </FormField>
          <FormField error={entryErrors.ownerName}>
            <input
              placeholder="Owner Name"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className={inputClass}
            />
          </FormField>
          <FormField error={entryErrors.phone}>
            <input
              placeholder="Phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={inputClass}
            />
          </FormField>
          <button
            onClick={handleEntry}
            disabled={entrySubmitting}
            className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white px-5 py-2 rounded-lg font-medium"
          >
            {entrySubmitting ? "Adding..." : "Add Vehicle"}
          </button>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-4 space-y-3">
        <p className="text-sm font-semibold text-slate-600">Vehicle Exit</p>
        {exitErrors.form && (
          <p className="text-sm text-red-600">{exitErrors.form}</p>
        )}
        <div className="flex flex-wrap gap-3">
          <FormField error={exitErrors.recordId}>
            <input
              className={`${inputClass} min-w-[200px]`}
              placeholder="Record ID"
              value={recordId}
              onChange={(e) => setRecordId(e.target.value)}
            />
          </FormField>
          <button
            onClick={handleExit}
            disabled={exitSubmitting}
            className="bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-5 py-2 rounded-lg font-medium"
          >
            {exitSubmitting ? "Processing..." : "Exit Vehicle"}
          </button>
        </div>
      </div>
    </div>
  );
}
