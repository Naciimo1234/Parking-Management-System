import {
  LayoutDashboard,
  Car,
  ParkingSquare,
  ClipboardList,
  CreditCard,
  FileText,
  LogOut,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const navItems = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/vehicles", icon: Car, label: "Vehicles" },
  { to: "/parking-slots", icon: ParkingSquare, label: "Parking Slots" },
  { to: "/records", icon: ClipboardList, label: "Parking Records" },
  { to: "/payments", icon: CreditCard, label: "Payments" },
  { to: "/reports", icon: FileText, label: "Reports" },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const username = localStorage.getItem("username") || "Admin";

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <aside className="w-64 lg:w-72 bg-gradient-to-b from-slate-900 to-blue-900 text-white min-h-screen flex flex-col shrink-0">
      <div className="text-center py-8 border-b border-white/10 px-4">
        <h1 className="text-2xl font-bold tracking-tight">Parking System</h1>
        <p className="text-blue-200/80 mt-1 text-sm">Admin Panel</p>
        <p className="text-xs text-blue-300/60 mt-2">Signed in as {username}</p>
      </div>

      <nav className="mt-4 flex-1">
        {navItems.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-6 py-3.5 mx-3 my-0.5 rounded-lg transition duration-200 ${
                active
                  ? "bg-white/15 text-white font-semibold"
                  : "text-blue-100 hover:bg-white/10"
              }`}
            >
              <Icon size={20} />
              {label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={logout}
        className="m-4 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-red-600/90 hover:bg-red-600 transition font-medium"
      >
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}
