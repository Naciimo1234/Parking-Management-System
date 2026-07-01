import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import Layout from "../Components/Layout";
import FormField from "../Components/FormField";
import {
  recordsApi,
  vehiclesApi,
  slotsApi,
  getErrorMessage,
} from "../api/client";
import {
  validateRequired,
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
  "w-full border border-slate-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function AddParkingRecord() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [slots, setSlots] = useState([]);
  const [formData, setFormData] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return {
      vehicleID: "",
      slotID: "",
      entryTime: now.toISOString().slice(0, 16),
      exitTime: "",
    };
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [activeByVehicle, setActiveByVehicle] = useState({});

  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    Promise.all([
      vehiclesApi.getAll(),
      slotsApi.getAll(),
      recordsApi.getAll(),
    ])
      .then(([vRes, sRes, rRes]) => {
        const bySlot = getActiveRecordsBySlot(rRes.data);
        setVehicles(vRes.data);
        setActiveByVehicle(getActiveRecordsByVehicle(rRes.data));
        setSlots(sRes.data.filter((s) => isSlotTrulyAvailable(s, bySlot)));
      })
      .catch(() => setLoadError("Unable to load vehicles or slots."));
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const validate = () => {
    const fieldErrors = collectErrors({
      vehicleID: validateRequired(formData.vehicleID, "Vehicle"),
      slotID: validateRequired(formData.slotID, "Parking slot"),
      entryTime: validateDateTime(formData.entryTime, "Entry time"),
    });

    if (formData.exitTime) {
      const exitErr = validateDateTime(formData.exitTime, "Exit time");
      if (exitErr) fieldErrors.exitTime = exitErr;
      else if (new Date(formData.exitTime) <= new Date(formData.entryTime)) {
        fieldErrors.exitTime = "Exit time must be after entry time.";
      }
    }

    if (
      formData.vehicleID &&
      !isVehicleAvailable(formData.vehicleID, activeByVehicle)
    ) {
      fieldErrors.vehicleID =
        "This vehicle already has an active parking record.";
    }

    setErrors(fieldErrors);
    return !hasErrors(fieldErrors);
  };

  const saveRecord = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await recordsApi.create({
        vehicleID: Number(formData.vehicleID),
        slotID: Number(formData.slotID),
        entryTime: new Date(formData.entryTime).toISOString(),
        exitTime: formData.exitTime
          ? new Date(formData.exitTime).toISOString()
          : null,
      });

      const slot = slots.find((s) => (s.slotID ?? s.SlotID) === Number(formData.slotID));
      if (slot && !formData.exitTime) {
        const sId = slot.slotID ?? slot.SlotID;
        await slotsApi.update(sId, {
          slotID: sId,
          slotNumber: slot.slotNumber ?? slot.SlotNumber,
          status: "Occupied",
        });
      }

      navigate("/records");
    } catch (err) {
      setErrors({ form: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="p-6 md:p-8 max-w-2xl">
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Add Parking Record</h2>
        <p className="text-slate-500 mb-8">Manually create a new parking entry</p>

        {loadError && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg mb-6 text-sm">
            {loadError}
          </div>
        )}

        <form
          onSubmit={saveRecord}
          className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-5"
        >
          {errors.form && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {errors.form}
            </div>
          )}

          <FormField label="Vehicle" required error={errors.vehicleID}>
            <select
              name="vehicleID"
              value={formData.vehicleID}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Select vehicle...</option>
               {vehicles
                .filter((v) => isVehicleAvailable(v.vehicleID ?? v.VehicleID, activeByVehicle))
                .map((v) => (
                <option key={v.vehicleID ?? v.VehicleID} value={v.vehicleID ?? v.VehicleID}>
                  {v.plateNumber ?? v.PlateNumber} — {v.ownerName ?? v.OwnerName}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Parking Slot" required error={errors.slotID}>
            <select
              name="slotID"
              value={formData.slotID}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="">Select available slot...</option>
              {slots.map((s) => (
                <option key={s.slotID ?? s.SlotID} value={s.slotID ?? s.SlotID}>
                  {s.slotNumber ?? s.SlotNumber}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Entry Time" required error={errors.entryTime}>
            <input
              type="datetime-local"
              name="entryTime"
              value={formData.entryTime}
              onChange={handleChange}
              className={inputClass}
            />
          </FormField>

          <FormField label="Exit Time" error={errors.exitTime} hint="Optional">
            <input
              type="datetime-local"
              name="exitTime"
              value={formData.exitTime}
              onChange={handleChange}
              className={inputClass}
            />
          </FormField>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate("/records")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft size={16} />
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <Save size={16} />
              {submitting ? "Saving..." : "Save Record"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
