import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Car, Plus, RefreshCw } from "lucide-react";
import Layout from "../Components/Layout";
import { vehiclesApi, getErrorMessage } from "../api/client";

export default function VehicleList() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loadVehicles = async () => {
    try {
      setLoading(true);
      const res = await vehiclesApi.getAll();
      setVehicles(res.data);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const deleteVehicle = async (id) => {
    if (!window.confirm("Delete this vehicle?")) return;

    try {
      await vehiclesApi.delete(id);
      setVehicles((prev) => prev.filter((v) => v.vehicleID !== id));
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  return (
    <Layout>
      <div className="p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
              <Car className="text-blue-600" size={32} />
              Vehicles
            </h1>
            <p className="text-slate-500 mt-1">Manage all registered vehicles</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={loadVehicles}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-white"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
            <button
              onClick={() => navigate("/add-vehicle")}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg shadow-sm"
            >
              <Plus size={18} />
              Add Vehicle
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-48">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl">
            {error}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead>
                  <tr className="bg-slate-800 text-white text-left text-sm">
                    <th className="p-4 font-semibold">ID</th>
                    <th className="p-4 font-semibold">Plate Number</th>
                    <th className="p-4 font-semibold">Type</th>
                    <th className="p-4 font-semibold">Owner</th>
                    <th className="p-4 font-semibold">Phone</th>
                    <th className="p-4 font-semibold text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-slate-500">
                        No vehicles found. Add your first vehicle to get started.
                      </td>
                    </tr>
                  ) : (
                    vehicles.map((v) => (
                      <tr
                        key={v.vehicleID}
                        className="border-t border-slate-100 hover:bg-blue-50/40 transition"
                      >
                        <td className="p-4 text-slate-600 font-mono text-sm">
                          #{v.vehicleID}
                        </td>
                        <td className="p-4 font-semibold text-slate-800">
                          {v.plateNumber}
                        </td>
                        <td className="p-4">
                          <span className="bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full text-sm font-medium">
                            {v.vehicleType}
                          </span>
                        </td>
                        <td className="p-4 text-slate-700">{v.ownerName}</td>
                        <td className="p-4 text-slate-600">{v.phone}</td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() =>
                              navigate(`/vehicles/${v.vehicleID}/edit`)
                            }
                            className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-1.5 rounded-lg text-sm mr-2"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => deleteVehicle(v.vehicleID)}
                            className="bg-red-600 hover:bg-red-700 text-white px-4 py-1.5 rounded-lg text-sm"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
