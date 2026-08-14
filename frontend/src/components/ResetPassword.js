import React, { useState } from "react";
import NavbarLanding from "../components/NavbarLanding";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const res = await axios.post(
        `http://localhost:5000/api/auth/reset-password/${token}`,
        { password }
      );

      setMessage(res.data.message || "Password reset successful! Redirecting...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Reset failed");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <div className="bg-blue-600 text-white shadow-md">
        <NavbarLanding />
      </div>

      {/* Main Content */}
      <div className="flex-grow flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white mt-10 p-6 border rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">
            Reset Password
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
              type="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
              required
            />
            <button
              type="submit"
              className="w-full p-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
            >
              Reset Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
