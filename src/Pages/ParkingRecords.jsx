import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, Plus, RefreshCw } from "lucide-react";
import Layout from "../Components/Layout";
import {
  recordsApi,
  vehiclesApi,
  slotsApi,
  getErrorMessage,
} from "../api/client";
import { isRecordActive } from "../utils/parkingUtils";

export default function ParkingRecords() {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [vehicles, setVehicles] = useState({});
  const [slots, setSlots] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exitingId, setExitingId] = useState(null);

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      const [recordsRes, vehiclesRes, slotsRes] = await Promise.all([
        recordsApi.getAll(),
        vehiclesApi.getAll(),
        slotsApi.getAll(),
      ]);

      setRecords(recordsRes.data);
      setVehicles(
        Object.fromEntries((vehiclesRes.data || []).map((v) => [v.vehicleID ?? v.VehicleID, v]))
      );
      setSlots(
        Object.fromEntries((slotsRes.data || []).map((s) => [s.slotID ?? s.SlotID, s]))
      );
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const exitCar = async (record) => {
    if (!window.confirm("Mark this vehicle as exited?")) return;

    const rId = record.recordID ?? record.RecordID;
    setExitingId(rId);
    setRecords((prev) =>
      prev.map((r) =>
        (r.recordID ?? r.RecordID) === rId ? { ...r, isExiting: true } : r
      )
    );

    try {
      await recordsApi.exit(rId);

      const slotId = record.slotID ?? record.SlotID;
      const slot = slots[slotId];
      if (slot) {
        await slotsApi.update(slotId, {
          slotID: slotId,
          slotNumber: slot.slotNumber ?? slot.SlotNumber,
          status: "Available",
        });
      }

      await fetchRecords();
    } catch (err) {
      alert(getErrorMessage(err));
      setRecords((prev) =>
        prev.map((r) =>
          (r.recordID ?? r.RecordID) === rId ? { ...r, isExiting: false } : r
        )
      );
    } finally {
      setExitingId(null);
    }
  };

  
const deleteRecord = async (id) => {
  if (!window.confirm("Are you sure you want to delete this record?")) return;

  try {
    await recordsApi.delete(id); // DELETE API
    fetchRecords();
  } catch (err) {
    alert(getErrorMessage(err));
  }
};

const activeCount = records.filter(isRecordActive).length;
const exitedCount = records.length - activeCount;
  return (
    <Layout>
      <div className="p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
              <ClipboardList className="text-blue-600" size={32} />
              Parking Records
            </h1>
            <p className="text-slate-500 mt-1">
              Track all vehicle entries and exits
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={fetchRecords}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-white"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
            <button
              onClick={() => navigate("/records/add")}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
            >
              <Plus size={16} />
              Add Record
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <p className="text-sm text-slate-500">Total Records</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{records.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <p className="text-sm text-slate-500">Currently Parked</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">{activeCount}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <p className="text-sm text-slate-500">Exited</p>
            <p className="text-3xl font-bold text-slate-600 mt-1">{exitedCount}</p>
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
                    <th className="p-4 font-semibold">Record #</th>
                    <th className="p-4 font-semibold">Vehicle</th>
                    <th className="p-4 font-semibold">Slot</th>
                    <th className="p-4 font-semibold">Entry Time</th>
                    <th className="p-4 font-semibold">Exit Time</th>
                    <th className="p-4 font-semibold">Status</th>
                    <th className="p-4 font-semibold text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence>
                    {records.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-12 text-center text-slate-500">
                          No parking records found. Assign a slot or add a record.
                        </td>
                      </tr>
                    ) : (
                      records.map((r) => {
                        const rId = r.recordID ?? r.RecordID;
                        const vId = r.vehicleID ?? r.VehicleID;
                        const sId = r.slotID ?? r.SlotID;
                        const vehicle = vehicles[vId];
                        const slot = slots[sId];

                        return (
                          <motion.tr
                            key={rId}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.2 }}
                            className={`border-t border-slate-100 transition-colors
                              ${isRecordActive(r) ? "bg-emerald-50/50" : "bg-slate-50"}
                              ${r.isExiting ? "bg-amber-50" : ""}
                              hover:bg-blue-50/40`}
                          >
                            <td className="p-4 font-mono text-sm text-slate-600">
                              #{rId}
                            </td>
                            <td className="p-4">
                              {vehicle ? (
                                <div>
                                  <p className="font-semibold text-slate-800">
                                    {vehicle.plateNumber ?? vehicle.PlateNumber}
                                  </p>
                                  <p className="text-xs text-slate-500">
                                    {vehicle.ownerName ?? vehicle.OwnerName}
                                  </p>
                                </div>
                              ) : (
                                <span className="text-slate-400">ID: {vId}</span>
                              )}
                            </td>
                            <td className="p-4">
                              {slot ? (
                                <span className="bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full text-sm font-medium">
                                  {slot.slotNumber ?? slot.SlotNumber}
                                </span>
                              ) : (
                                <span className="text-slate-400">#{sId}</span>
                              )}
                            </td>
                            <td className="p-4 text-sm text-slate-700">
                              {r.entryTime ?? r.EntryTime
                                ? new Date(r.entryTime ?? r.EntryTime).toLocaleString()
                                : "—"}
                            </td>
                            <td className="p-4 text-sm text-slate-700">
                              {(r.exitTime ?? r.ExitTime) && !isRecordActive(r)
                                ? new Date(r.exitTime ?? r.ExitTime).toLocaleString()
                                : "—"}
                            </td>
                            <td className="p-4">
                              {isRecordActive(r) ? (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                                  Parked
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-200 text-slate-700">
                                  Exited
                                </span>
                              )}
                            </td>
                            <td className="p-4 text-center">
  <div className="flex items-center justify-center gap-2">

    {isRecordActive(r) ? (
      <button
        onClick={() => exitCar(r)}
        disabled={exitingId === rId}
        className="bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium"
      >
        {exitingId === rId ? "Exiting..." : "Exit"}
      </button>
    ) : (
      <span className="text-slate-400 text-sm">Done</span>
    )}

    <button
      onClick={() => deleteRecord(rId)}
      className="bg-gray-700 hover:bg-gray-800 text-white px-2 py-2 rounded-lg text-sm font-medium"
    >
      Delete
    </button>

  </div>
</td>
                          </motion.tr>
                        );
                      })
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
