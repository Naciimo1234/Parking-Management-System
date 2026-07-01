import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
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
  "w-full border border-slate-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-amber-500";

export default function UpdateVehicle() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [plateNumber, setPlateNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadVehicle() {
      try {
        setLoading(true);
        const res = await vehiclesApi.getById(id);
        setPlateNumber(res.data.plateNumber);
        setVehicleType(res.data.vehicleType);
        setOwnerName(res.data.ownerName);
        setPhone(res.data.phone);
      } catch (err) {
        setErrors({ form: getErrorMessage(err) });
      } finally {
        setLoading(false);
      }
    }
    loadVehicle();
  }, [id]);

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

  const updateVehicle = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    try {
      await vehiclesApi.update(id, {
        vehicleID: Number(id),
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

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 md:p-8 flex justify-center">
        <div className="bg-white w-full max-w-xl rounded-2xl shadow-sm border border-slate-200 p-8">
          <div className="flex items-center gap-3 mb-8">
            <FaCar className="text-4xl text-amber-500" />
            <h1 className="text-3xl font-bold text-slate-800">Update Vehicle</h1>
          </div>

          {errors.form && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg mb-5 text-sm">
              {errors.form}
            </div>
          )}

          <form onSubmit={updateVehicle} className="space-y-5">
            <FormField label="Plate Number" required error={errors.plateNumber}>
              <input
                type="text"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                className={inputClass}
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
                />
              </div>
            </FormField>

            <div className="flex justify-end gap-3 pt-4">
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
                className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white px-5 py-3 rounded-lg"
              >
                <FaSave />
                {submitting ? "Updating..." : "Update Vehicle"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
