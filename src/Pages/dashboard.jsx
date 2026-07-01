import { useEffect, useState } from "react";
import Layout from "../Components/Layout";
import StatCard from "../Components/StatCard";
import ParkingActions from "../Components/ParkingActions";
import {
  vehiclesApi,
  slotsApi,
  recordsApi,
  paymentsApi,
} from "../api/client";
import { Car, ParkingSquare, CircleParking, DollarSign } from "lucide-react";

export default function Dashboard() {
  const [vehicles, setVehicles] = useState(0);
  const [slots, setSlots] = useState(0);
  const [records, setRecords] = useState(0);
  const [payments, setPayments] = useState(0);
  const [occupied, setOccupied] = useState(0);

  const loadDashboard = async () => {
    try {
      const [vehicleRes, slotRes, recordRes, paymentRes] = await Promise.all([
        vehiclesApi.getAll(),
        slotsApi.getAll(),
        recordsApi.getAll(),
        paymentsApi.getAll(),
      ]);

      setVehicles(vehicleRes.data.length);
      setSlots(slotRes.data.length);
      setRecords(recordRes.data.length);
      setPayments(paymentRes.data.length);
      setOccupied(
        slotRes.data.filter((s) => {
          const st = (s.status ?? s.Status ?? "").toString().toLowerCase();
          return st === "occupied";
        }).length
      );
    } catch (error) {
      console.error("Dashboard Error:", error);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <Layout>
      <div className="p-6 md:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 mt-1">
            Welcome back! Here&apos;s your parking overview.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <StatCard
            title="Total Vehicles"
            value={vehicles}
            color="bg-blue-600 text-white"
            icon={<Car size={28} />}
          />
          <StatCard
            title="Parking Slots"
            value={`${occupied}/${slots}`}
            subtitle="occupied"
            color="bg-emerald-600 text-white"
            icon={<ParkingSquare size={28} />}
          />
          <StatCard
            title="Parking Records"
            value={records}
            color="bg-violet-600 text-white"
            icon={<CircleParking size={28} />}
          />
          <StatCard
            title="Payments"
            value={payments}
            color="bg-amber-500 text-white"
            icon={<DollarSign size={28} />}
          />
        </div>

        <div className="mt-10">
          <ParkingActions onSuccess={loadDashboard} />
        </div>
      </div>
    </Layout>
  );
}
