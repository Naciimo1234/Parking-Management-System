import { useEffect, useState, useCallback } from "react";
import { CreditCard, RefreshCw, DollarSign } from "lucide-react";
import Layout from "../Components/Layout";

import FormField from "../Components/FormField";
import {
  paymentsApi,
  recordsApi,
  vehiclesApi,
  getErrorMessage,
} from "../api/client";
import {
  validateRequired,
  validateNumber,
  collectErrors,
  hasErrors,
} from "../utils/validation";

const inputClass =
  "w-full border border-slate-300 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function Payment() {
  const [payments, setPayments] = useState([]);
  const [allRecords, setAllRecords] = useState([]);
  const [vehicles, setVehicles] = useState({});
  const [form, setForm] = useState({ recordID: "", amount: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [paymentsRes, recordsRes, vehiclesRes] = await Promise.all([
        paymentsApi.getAll(),
        recordsApi.getAll(),
        vehiclesApi.getAll(),
      ]);

      setPayments(paymentsRes.data);
      setAllRecords(recordsRes.data);
      setVehicles(
        Object.fromEntries((vehiclesRes.data || []).map((v) => [v.vehicleID ?? v.VehicleID, v]))
      );
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
    setSuccess("");
  };

  const validate = () => {
    const fieldErrors = collectErrors({
      recordID: validateRequired(form.recordID, "Parking record"),
      amount: validateNumber(form.amount, "Amount", { min: 0.01 }),
    });
    setErrors(fieldErrors);
    return !hasErrors(fieldErrors);
  };

  const addPayment = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setSuccess("");
    try {
      await paymentsApi.create({
        recordID: Number(form.recordID),
        amount: Number(form.amount),
        paymentDate: new Date().toISOString(),
      });

      setForm({ recordID: "", amount: "" });
      setSuccess("Payment saved successfully.");
      await fetchData();
    } catch (err) {
      setErrors({ form: getErrorMessage(err) });
    } finally {
      setSubmitting(false);
    }
  };

  const totalRevenue = payments.reduce((sum, p) => sum + (p.amount ?? p.Amount ?? 0), 0);

  const getRecordLabel = (record) => {
    const vId = record.vehicleID ?? record.VehicleID;
    const vehicle = vehicles[vId];
    const plate = vehicle?.plateNumber ?? vehicle?.PlateNumber ?? `Vehicle #${vId}`;
    return `Record #${record.recordID ?? record.RecordID} — ${plate} (Slot #${record.slotID ?? record.SlotID})`;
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
              <CreditCard className="text-blue-600" size={32} />
              Payments
            </h1>
            <p className="text-slate-500 mt-1">
              Record and view parking payments linked to active records
            </p>
          </div>
          <button
            onClick={fetchData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-white"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <p className="text-sm text-slate-500">Total Payments</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{payments.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
            <p className="text-sm text-slate-500">Total Revenue</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1 flex items-center gap-1">
              <DollarSign size={28} />
              {totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">New Payment</h2>

          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-lg mb-4 text-sm">
              {success}
            </div>
          )}
          {errors.form && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
              {errors.form}
            </div>
          )}

          <form onSubmit={addPayment} className="grid md:grid-cols-3 gap-4 items-start">
            <FormField label="Parking Record" required error={errors.recordID}>
              <select
                name="recordID"
                value={form.recordID}
                onChange={handleChange}
                className={inputClass}
              >
                <option value="">Select parking record...</option>
                {allRecords.map((r) => (
                  <option key={r.recordID} value={r.recordID}>
                    {getRecordLabel(r)}
                    {r.exitTime ? " (Exited)" : " (Active)"}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Amount ($)" required error={errors.amount}>
              <input
                type="number"
                name="amount"
                value={form.amount}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                placeholder="0.00"
                className={inputClass}
              />
            </FormField>

            <div className="md:pt-7">
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg py-2.5 font-semibold transition"
              >
                {submitting ? "Saving..." : "Save Payment"}
              </button>
            </div>
          </form>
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
              <table className="w-full min-w-[600px]">
                <thead>
  <tr className="bg-slate-800 text-white text-left text-sm">
    <th className="p-4 font-semibold">Payment ID</th>
    <th className="p-4 font-semibold">Record</th>
    <th className="p-4 font-semibold">Vehicle</th>
    <th className="p-4 font-semibold">Amount</th>
    <th className="p-4 font-semibold">Date</th>
    <th className="p-4 font-semibold text-center">Action</th>
  </tr>
</thead>
                <tbody>
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-12 text-center text-slate-500">
                           No payments recorded yet.
                           </td>
                    </tr>
                  ) : (
                    payments.map((p) => {
                      const pRecordId = p.recordID ?? p.RecordID;
                      const linkedRecord = allRecords.find(
                        (r) => (r.recordID ?? r.RecordID) === pRecordId
                      );
                      const vehicle = linkedRecord
                        ? vehicles[linkedRecord.vehicleID ?? linkedRecord.VehicleID]
                        : null;

                      const pId = p.paymentID ?? p.PaymentID;
                      const pAmt = p.amount ?? p.Amount;
                      const pDate = p.paymentDate ?? p.PaymentDate;

                      return (
                        <tr
  key={pId}
  className="border-t border-slate-100 hover:bg-blue-50/40 transition"
>
  <td className="p-4 font-mono text-sm">#{pId}</td>

  <td className="p-4">
    <span className="bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full text-sm font-medium">
      Record #{pRecordId}
    </span>
  </td>

  <td className="p-4 text-sm text-slate-700">
    {vehicle?.plateNumber ?? vehicle?.PlateNumber ?? "—"}
  </td>

  <td className="p-4 font-semibold text-emerald-600">
    ${Number(pAmt ?? 0).toFixed(2)}
  </td>

  <td className="p-4 text-sm text-slate-600">
    {pDate ? new Date(pDate).toLocaleString() : "—"}
  </td>

  <td className="p-4 text-center">
    <button
      onClick={() => deletePayment(pId)}
      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
    >
      Delete
    </button>
  </td>
</tr>
                      );
                    })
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
