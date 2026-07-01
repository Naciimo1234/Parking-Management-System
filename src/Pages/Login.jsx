import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ParkingCircle } from "lucide-react";
import FormField from "../Components/FormField";
import { validateRequired, collectErrors, hasErrors } from "../utils/validation";

export default function Login() {
  const navigate = useNavigate();
  const [user, setUser] = useState({ username: "", password: "" });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
    setErrors((prev) => ({ ...prev, [e.target.name]: "" }));
  };

  const handleLogin = (e) => {
    e.preventDefault();

    const fieldErrors = collectErrors({
      username: validateRequired(user.username, "Username"),
      password: validateRequired(user.password, "Password"),
    });

    setErrors(fieldErrors);
    if (hasErrors(fieldErrors)) return;

    localStorage.setItem("username", user.username.trim());
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex justify-center items-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-8 md:p-10">
        <div className="text-center mb-8">
          <ParkingCircle className="mx-auto text-blue-600 mb-3" size={48} />
          <h1 className="text-3xl font-bold text-slate-800">Parking System</h1>
          <p className="text-slate-500 mt-2">Sign in to your admin account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <FormField label="Username" required error={errors.username}>
            <input
              type="text"
              name="username"
              value={user.username}
              onChange={handleChange}
              placeholder="Enter username"
              className="w-full border border-slate-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </FormField>

          <FormField label="Password" required error={errors.password}>
            <input
              type="password"
              name="password"
              value={user.password}
              onChange={handleChange}
              placeholder="Enter password"
              className="w-full border border-slate-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </FormField>

          <button
            type="submit"
            className="w-full bg-blue-700 text-white py-3 rounded-xl hover:bg-blue-800 font-semibold transition"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}
