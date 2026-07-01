import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ParkingSquare, RefreshCw, AlertTriangle } from "lucide-react";
import Layout from "../Components/Layout";
import AllotSlotModal from "../Components/AllotSlotModal";
import { slotsApi, recordsApi, vehiclesApi, getErrorMessage } from "../api/client";
import {
  getActiveRecordsBySlot,
  getSyncConflictSlots,
  isRecordActive,
  isSlotTrulyAvailable,
  normalizeId,
} from "../utils/parkingUtils";

export default function ParkingSlots() {
  const navigate = useNavigate();

  const [slots, setSlots] = useState([]);
  const [slotVehicles, setSlotVehicles] = useState({});
  const [activeBySlot, setActiveBySlot] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);

      const [slotsRes, recordsRes, vehiclesRes] = await Promise.all([
        slotsApi.getAll(),
        recordsApi.getActive(),
        vehiclesApi.getAll(),
      ]);

      const activeRecords = Array.isArray(recordsRes.data)
        ? recordsRes.data.filter(isRecordActive)
        : [];

      const bySlot = getActiveRecordsBySlot(activeRecords);

      const vehiclesById = Object.fromEntries(
        (vehiclesRes.data || []).map((vehicle) => [
          normalizeId(vehicle.vehicleID ?? vehicle.VehicleID),
          vehicle,
        ])
      );

      const activeVehicles = {};

      activeRecords.forEach((record) => {
        const slotId = normalizeId(record.slotID ?? record.SlotID);
        const vehicleId = normalizeId(record.vehicleID ?? record.VehicleID);

        activeVehicles[slotId] = vehiclesById[vehicleId] || null;
      });

      setSlots(Array.isArray(slotsRes.data) ? slotsRes.data : []);
      setActiveBySlot(bySlot);
      setSlotVehicles(activeVehicles);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const availableSlots = useMemo(() => {
    return slots.filter((slot) => isSlotTrulyAvailable(slot, activeBySlot));
  }, [slots, activeBySlot]);

  const syncConflicts = useMemo(() => {
    return getSyncConflictSlots(slots, activeBySlot);
  }, [slots, activeBySlot]);

  const displayedSlots = showOnlyAvailable ? availableSlots : slots;
  const occupied = slots.length - availableSlots.length;

  const handleSlotClick = (slot) => {
    if (!isSlotTrulyAvailable(slot, activeBySlot)) return;
    setSelectedSlot(slot);
  };
  const deletePayment = async (id) => {
  if (!window.confirm("Are you sure you want to delete this payment?")) return;

  try {
    await paymentsApi.delete(id);
    fetchData();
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
              <ParkingSquare className="text-blue-600" size={32} />
              Parking Slots
            </h1>

            <p className="text-slate-500 mt-1">
              Blue slots are free — click one to park a vehicle
            </p>
          </div>

          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-white transition"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="mt-4 text-slate-600 font-medium">
                Loading slots...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl">
            {error}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="bg-white rounded-xl shadow-sm border border-emerald-200 p-5">
                <p className="text-sm text-slate-500 font-medium">
                  Available
                </p>
                <p className="text-3xl font-bold text-emerald-600 mt-1">
                  {availableSlots.length}
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-red-200 p-5">
                <p className="text-sm text-slate-500 font-medium">
                  Occupied
                </p>
                <p className="text-3xl font-bold text-red-600 mt-1">
                  {occupied}
                </p>
              </div>
            </div>

            {availableSlots.length > 0 ? (
              <div className="bg-blue-600 text-white rounded-xl p-5 mb-6">
                <p className="font-semibold text-lg mb-2">Available Slots</p>
                <p className="text-blue-100 text-sm mb-3">
                  Click any slot below to assign a vehicle.
                </p>

                <div className="flex flex-wrap gap-2">
                  {availableSlots.map((slot) => {
                    const slotId = slot.slotID ?? slot.SlotID;

                    return (
                      <button
                        key={slotId}
                        type="button"
                        onClick={() => handleSlotClick(slot)}
                        className="bg-white text-blue-700 font-bold px-4 py-2 rounded-lg hover:bg-blue-50 transition shadow-sm"
                      >
                        {slot.slotNumber ?? slot.SlotNumber}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-6">
                <p className="font-semibold text-amber-900 text-lg">
                  No available slots right now
                </p>

                <p className="text-amber-800 text-sm mt-1">
                  All parking slots are currently in use. Go to{" "}
                  <button
                    type="button"
                    onClick={() => navigate("/records")}
                    className="underline font-semibold hover:text-amber-950"
                  >
                    Parking Records
                  </button>{" "}
                  and click <strong>Exit</strong> on a parked vehicle to free a
                  slot, then click Refresh here.
                </p>
              </div>
            )}

            {syncConflicts.length > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6 flex gap-3">
                <AlertTriangle
                  className="text-orange-600 shrink-0 mt-0.5"
                  size={20}
                />

                <div className="text-sm text-orange-900">
                  <p className="font-semibold">Data sync notice</p>
                  <p className="mt-1">
                    {syncConflicts.length} slot(s) are marked available in
                    ParkingSlots but still have active parking records. Exit
                    those records first.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <p className="text-sm font-medium text-slate-600">All slots</p>

              <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOnlyAvailable}
                  onChange={(e) => setShowOnlyAvailable(e.target.checked)}
                  className="rounded border-slate-300"
                />
                Show only available
              </label>
            </div>

            {displayedSlots.length === 0 ? (
              <p className="text-center text-slate-500 py-12">
                No slots match this filter.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-4">
                {displayedSlots.map((slot) => {
                  const slotId = normalizeId(slot.slotID ?? slot.SlotID);
                  const vehicle = slotVehicles[slotId];
                  const isAvailable = isSlotTrulyAvailable(slot, activeBySlot);
                  const slotNumber = slot.slotNumber ?? slot.SlotNumber;

                  return (
                    <div key={slotId} className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() => handleSlotClick(slot)}
                        disabled={!isAvailable}
                        title={
                          isAvailable
                            ? `Assign vehicle to ${slotNumber}`
                            : `${slotNumber} is occupied`
                        }
                        className={`w-full aspect-square max-w-[72px] rounded-xl shadow-md text-white text-xl font-bold transition duration-200 ${
                          isAvailable
                            ? "bg-blue-700 hover:bg-blue-800 hover:scale-105 cursor-pointer ring-2 ring-blue-300 ring-offset-1"
                            : "bg-red-500 cursor-default"
                        }`}
                      >
                        P
                      </button>

                      <h3 className="mt-2 font-semibold text-sm text-slate-700">
                        {slotNumber}
                      </h3>

                      <span
                        className={`text-xs font-bold mt-0.5 ${
                          isAvailable ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {isAvailable ? "Available" : "Occupied"}
                      </span>

                      {vehicle && (
                        <div className="mt-1 text-center">
                          <p className="text-xs font-semibold text-slate-800 truncate max-w-[90px]">
                            {vehicle.plateNumber ?? vehicle.PlateNumber}
                          </p>
                          <p className="text-[10px] text-slate-500 truncate max-w-[90px]">
                            {vehicle.ownerName ?? vehicle.OwnerName}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-10 pt-6 border-t border-slate-200 flex flex-wrap gap-6">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-blue-700 rounded ring-2 ring-blue-300" />
                <span className="text-sm text-slate-600">
                  Available — click to assign
                </span>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-5 h-5 bg-red-500 rounded" />
                <span className="text-sm text-slate-600">Occupied</span>
              </div>
            </div>
          </>
        )}
      </div>

      {selectedSlot && (
        <AllotSlotModal
          slot={selectedSlot}
          onClose={() => setSelectedSlot(null)}
          onSuccess={loadData}
        />
      )}
    </Layout>
  );
}