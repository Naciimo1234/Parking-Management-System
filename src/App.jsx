import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./Components/ProtectedRoute";
import Login from "./Pages/Login";
import Dashboard from "./Pages/dashboard";
import VehicleList from "./Pages/VehicleList";
import ParkingSlots from "./Pages/ParkingSlots";
import ParkingRecords from "./Pages/ParkingRecords";
import AddParkingRecord from "./Pages/AddParkingRecord";
import AddVehicle from "./Pages/AddVehicle";
import UpdateVehicle from "./Pages/UpdateVehicle";
import Payment from "./Pages/Payment";
import Reports from "./Pages/Reports";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Navigate to="/" replace />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vehicles"
          element={
            <ProtectedRoute>
              <VehicleList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-vehicle"
          element={
            <ProtectedRoute>
              <AddVehicle />
            </ProtectedRoute>
          }
        />
        <Route
          path="/vehicles/:id/edit"
          element={
            <ProtectedRoute>
              <UpdateVehicle />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parking-slots"
          element={
            <ProtectedRoute>
              <ParkingSlots />
            </ProtectedRoute>
          }
        />
        <Route
          path="/ParkingSlots"
          element={<Navigate to="/parking-slots" replace />}
        />
        <Route
          path="/records"
          element={
            <ProtectedRoute>
              <ParkingRecords />
            </ProtectedRoute>
          }
        />
        <Route
          path="/records/add"
          element={
            <ProtectedRoute>
              <AddParkingRecord />
            </ProtectedRoute>
          }
        />
        <Route
          path="/payments"
          element={
            <ProtectedRoute>
              <Payment />
            </ProtectedRoute>
          }
        />
        <Route
          path="/reports"
          element={
            <ProtectedRoute>
              <Reports />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
