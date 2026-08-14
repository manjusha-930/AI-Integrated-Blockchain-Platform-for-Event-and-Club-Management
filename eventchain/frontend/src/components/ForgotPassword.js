import React, { useState } from "react";
import NavbarLanding from "../components/NavbarLanding";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/forgot-password",
        { email }
      );

      setMessage(res.data.message || "Check your email for the reset link.");

      // If backend sends a token (for testing purposes)
      if (res.data.token) {
        setTimeout(() => {
          navigate(`/reset-password/${res.data.token}`);
        }, 1000);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Error sending reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar with blue background */}
      <div className="bg-blue-600 text-white shadow-md">
        <NavbarLanding />
      </div>

      {/* Main Section */}
      <div className="flex-grow flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white mt-10 p-6 border rounded-2xl shadow-lg">
          <h2 className="text-2xl font-bold mb-4 text-center text-gray-800">
            Forgot Password
          </h2>

          {message && (
            <p
              className={`mb-4 text-center ${
                message.includes("Check")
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
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
              required
            />

            <button
              type="submit"
              className={`w-full p-2 text-white rounded transition ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <p className="mt-4 text-center text-gray-700">
            Remembered your password?{" "}
            <span
              className="text-blue-600 font-semibold cursor-pointer hover:underline"
              onClick={() => navigate("/login")}
            >
              Login
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
