import React, { useState } from "react";
import NavbarLanding from "../components/NavbarLanding";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", form);
      const { token, user } = res.data;

      if (!user || !user.role) throw new Error("Invalid response from server");

      localStorage.setItem("token", token);
      localStorage.setItem("role", user.role);

      setMessage("Login successful! Redirecting...");

      setTimeout(() => {
        switch (user.role) {
          case "coordinator":
            navigate("/coordinator-dashboard");
            break;
          case "sponsor":
            navigate("/sponsor-dashboard");
            break;
          case "council":
            navigate("/council-dashboard");
            break;
          default:
            navigate("/login");
        }
      }, 1000);
    } catch (err) {
      console.error("Login Error:", err.response?.data || err.message);
      setMessage(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* ✅ Navbar Section (with gradient only on top) */}
      <div className="bg-gradient-to-r from-blue-500 to-indigo-600 pb-6">
        <NavbarLanding />
      </div>

      {/* ✅ Centered white login box */}
      <div className="flex-grow flex justify-center items-center bg-gray-50 px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4 text-center text-blue-700">
            Login
          </h2>

          {message && (
            <p
              className={`mb-4 text-center ${
                message.includes("successful")
                  ? "text-green-600"
                  : "text-red-500"
              }`}
            >
              {message}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              className="w-full p-2 border rounded"
              required
            />
            <button
              type="submit"
              className="w-full p-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
            >
              Login
            </button>
          </form>

          <p className="mt-4 text-center">
            <Link to="/forgot-password" className="text-blue-600 hover:underline">
              Forgot Password?
            </Link>
          </p>
          <p className="mt-2 text-center">
            Don’t have an account?{" "}
            <Link to="/register" className="text-blue-600 hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
