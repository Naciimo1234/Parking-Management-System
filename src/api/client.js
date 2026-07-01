import axios from "axios";

const BASE_URL = "https://localhost:7292/api";

export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

export const vehiclesApi = {
  getAll: () => api.get("/Vehicles"),
  getById: (id) => api.get(`/Vehicles/${id}`),
  create: (data) => api.post("/Vehicles", data),
  update: (id, data) => api.put(`/Vehicles/${id}`, data),
  delete: (id) => api.delete(`/Vehicles/${id}`),
};

export const slotsApi = {
  getAll: () => api.get("/ParkingSlots"),
  getById: (id) => api.get(`/ParkingSlots/${id}`),
  create: (data) => api.post("/ParkingSlots", data),
  update: (id, data) => api.put(`/ParkingSlots/${id}`, data),
  delete: (id) => api.delete(`/ParkingSlots/${id}`),
};

export const recordsApi = {
  getAll: () => api.get("/ParkingRecords"),
  getActive: () => api.get("/ParkingRecords"),
  getById: (id) => api.get(`/ParkingRecords/${id}`),
  create: (data) => api.post("/ParkingRecords", data),
  update: (id, data) => api.put(`/ParkingRecords/${id}`, data),
  exit: (id) => api.put(`/ParkingRecords/${id}/Exit`),
  delete: (id) => api.delete(`/ParkingRecords/${id}`),
};

export const paymentsApi = {
  getAll: () => api.get("/Payment"),
  create: (data) => api.post("/Payment", data),
  delete: (id) => api.delete(`/Payment/${id}`),
};



export function getErrorMessage(err) {
  const data = err?.response?.data;

  let message =
    data?.message ||
    data?.title ||
    (typeof data === "string" ? data : null) ||
    err?.message ||
    "An unexpected error occurred. Please try again.";

  if (/occupied|reserved/i.test(message)) {
    return "This parking slot is no longer available. Please refresh and choose another slot.";
  }

  if (/already parked|active record|already has/i.test(message)) {
    return "This vehicle already has an active parking record. Exit it first.";
  }

  return message;
}