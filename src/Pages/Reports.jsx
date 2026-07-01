import { useEffect, useState, useCallback, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { FileText, RefreshCw } from "lucide-react";
import Layout from "../Components/Layout";
import {
  vehiclesApi,
  slotsApi,
  recordsApi,
  paymentsApi,
  getErrorMessage,
} from "../api/client";

const PIE_COLORS = ["#2563eb", "#dc2626", "#16a34a", "#ca8a04", "#7c3aed"];

export default function Reports() {
  const [vehicles, setVehicles] = useState([]);
  const [slots, setSlots] = useState([]);
  const [records, setRecords] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const [vRes, sRes, rRes, pRes] = await Promise.all([
        vehiclesApi.getAll(),
        slotsApi.getAll(),
        recordsApi.getAll(),
        paymentsApi.getAll(),
      ]);
      setVehicles(vRes.data);
      setSlots(sRes.data);
      setRecords(rRes.data);
      setPayments(pRes.data);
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

  const stats = useMemo(() => {
    const availableSlots = slots.filter((s) => {
      const st = (s.status ?? s.Status ?? "").toString().toLowerCase();
      return st === "available" || st === "avalible";
    }).length;
    const occupiedSlots = slots.filter((s) => {
      const st = (s.status ?? s.Status ?? "").toString().toLowerCase();
      return st === "occupied";
    }).length;
    const activeRecords = records.filter((r) => !(r.exitTime ?? r.ExitTime)).length;
    const totalRevenue = payments.reduce((sum, p) => sum + (p.amount ?? p.Amount ?? 0), 0);
    const occupancyRate =
      slots.length > 0 ? Math.round((occupiedSlots / slots.length) * 100) : 0;

    return {
      totalVehicles: vehicles.length,
      totalSlots: slots.length,
      availableSlots,
      occupiedSlots,
      totalRecords: records.length,
      activeRecords,
      totalPayments: payments.length,
      totalRevenue,
      occupancyRate,
    };
  }, [vehicles, slots, records, payments]);

  const vehicleTypeData = useMemo(() => {
    const counts = {};
    vehicles.forEach((v) => {
      const type = v.vehicleType ?? v.VehicleType ?? "Unknown";
      counts[type] = (counts[type] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [vehicles]);

  const slotStatusData = useMemo(
    () => [
      { name: "Available", value: stats.availableSlots },
      { name: "Occupied", value: stats.occupiedSlots },
    ],
    [stats]
  );

  const monthlyRevenue = useMemo(() => {
    const months = {};
    payments.forEach((p) => {
      const pDate = p.paymentDate ?? p.PaymentDate;
      if (!pDate) return;
      const key = new Date(pDate).toLocaleString("default", {
        month: "short",
        year: "numeric",
      });
      months[key] = (months[key] || 0) + (p.amount ?? p.Amount ?? 0);
    });
    return Object.entries(months).map(([month, revenue]) => ({
      month,
      revenue: Math.round(revenue * 100) / 100,
    }));
  }, [payments]);

  const recentActivity = useMemo(() => {
    return [...records]
      .sort((a, b) => new Date(b.entryTime ?? b.EntryTime) - new Date(a.entryTime ?? a.EntryTime))
      .slice(0, 5)
      .map((r) => {
        const vehicle = vehicles.find((v) => (v.vehicleID ?? v.VehicleID) === (r.vehicleID ?? r.VehicleID));
        const slot = slots.find((s) => (s.slotID ?? s.SlotID) === (r.slotID ?? r.SlotID));
        const rExitTime = r.exitTime ?? r.ExitTime;
        return {
          id: r.recordID ?? r.RecordID,
          plate: vehicle?.plateNumber ?? vehicle?.PlateNumber ?? `#${r.vehicleID ?? r.VehicleID}`,
          slot: slot?.slotNumber ?? slot?.SlotNumber ?? `#${r.slotID ?? r.SlotID}`,
          entry: r.entryTime ?? r.EntryTime,
          status: rExitTime ? "Exited" : "Parked",
        };
      });
  }, [records, vehicles, slots]);

  return (
    <Layout>
      <div className="p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
              <FileText className="text-blue-600" size={32} />
              Reports
            </h1>
            <p className="text-slate-500 mt-1">
              Overview of parking operations and revenue
            </p>
          </div>
          <button
            onClick={loadData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-white"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl">
            {error}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[
                { label: "Total Vehicles", value: stats.totalVehicles, color: "text-blue-600" },
                { label: "Occupancy Rate", value: `${stats.occupancyRate}%`, color: "text-emerald-600" },
                { label: "Active Parkings", value: stats.activeRecords, color: "text-amber-600" },
                { label: "Total Revenue", value: `$${stats.totalRevenue.toFixed(2)}`, color: "text-violet-600" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="bg-white rounded-xl shadow-sm border border-slate-200 p-5"
                >
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <p className={`text-2xl font-bold mt-1 ${item.color}`}>{item.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">
                  Slot Occupancy
                </h2>
                {slotStatusData.some((d) => d.value > 0) ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={slotStatusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label={({ name, value }) => `${name}: ${value}`}
                      >
                        {slotStatusData.map((_, i) => (
                          <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-slate-500 text-center py-16">No slot data available</p>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">
                  Vehicles by Type
                </h2>
                {vehicleTypeData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={vehicleTypeData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-slate-500 text-center py-16">No vehicle data available</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">
                  Monthly Revenue
                </h2>
                {monthlyRevenue.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(v) => [`$${v}`, "Revenue"]} />
                      <Bar dataKey="revenue" fill="#16a34a" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-slate-500 text-center py-16">No payment data yet</p>
                )}
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                <h2 className="text-lg font-semibold text-slate-800 mb-4">
                  Recent Activity
                </h2>
                {recentActivity.length > 0 ? (
                  <div className="space-y-3">
                    {recentActivity.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100"
                      >
                        <div>
                          <p className="font-semibold text-slate-800 text-sm">
                            {item.plate} — Slot {item.slot}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(item.entry).toLocaleString()}
                          </p>
                        </div>
                        <span
                          className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                            item.status === "Parked"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-500 text-center py-16">No recent activity</p>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
