import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCar, FaUser, FaPhone, FaArrowLeft, FaSave } from "react-icons/fa";
import Layout from "../Components/Layout";
import FormField from "../Components/FormField";
import { vehiclesApi, getErrorMessage } from "../api/client";
import {
  validateRequired,
  validatePhone,
  collectErrors,
  hasErrors,
} from "../utils/validation";

const inputClass =
  "w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function AddVehicle() {
  const navigate = useNavigate();
  const [plateNumber, setPlateNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const fieldErrors = collectErrors({
      plateNumber: validateRequired(plateNumber, "Plate number"),
      vehicleType: validateRequired(vehicleType, "Vehicle type"),
      ownerName: validateRequired(ownerName, "Owner name"),
      phone: validatePhone(phone),
    });
    setErrors(fieldErrors);
    return !hasErrors(fieldErrors);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await vehiclesApi.create({
        plateNumber: plateNumber.trim(),
        vehicleType,
        ownerName: ownerName.trim(),
        phone: phone.trim(),
      });
      navigate("/vehicles");
    } catch (err) {
      setErrors({ form: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="p-6 md:p-8 flex justify-center">
        <div className="bg-white w-full max-w-xl rounded-2xl shadow-sm border border-slate-200 p-8">
          <div className="flex items-center gap-3 mb-8">
            <FaCar className="text-4xl text-blue-600" />
            <h1 className="text-3xl font-bold text-slate-800">Add Vehicle</h1>
          </div>

          {errors.form && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-5 text-sm">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleAdd} className="space-y-5">
            <FormField label="Plate Number" required error={errors.plateNumber}>
              <input
                type="text"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                className={inputClass}
                placeholder="e.g. ABC-1234"
              />
            </FormField>

            <FormField label="Vehicle Type" required error={errors.vehicleType}>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                className={inputClass}
              >
                <option value="">Select vehicle type</option>
                <option>Car</option>
                <option>Bus</option>
                <option>Truck</option>
                <option>Motorcycle</option>
              </select>
            </FormField>

            <FormField label="Owner Name" required error={errors.ownerName}>
              <div className="relative">
                <FaUser className="absolute left-3 top-4 text-slate-400" />
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className={`${inputClass} pl-10`}
                  placeholder="Owner full name"
                />
              </div>
            </FormField>

            <FormField label="Phone Number" required error={errors.phone}>
              <div className="relative">
                <FaPhone className="absolute left-3 top-4 text-slate-400" />
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={`${inputClass} pl-10`}
                  placeholder="Contact number"
                />
              </div>
            </FormField>

            <div className="flex justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => navigate("/vehicles")}
                className="flex items-center gap-2 bg-slate-500 hover:bg-slate-600 text-white px-5 py-3 rounded-lg"
              >
                <FaArrowLeft />
                Back
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white px-5 py-3 rounded-lg"
              >
                <FaSave />
                {submitting ? "Saving..." : "Save Vehicle"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
