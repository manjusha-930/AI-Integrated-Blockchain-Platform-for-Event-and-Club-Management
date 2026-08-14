import React from "react";
import { Link } from "react-router-dom";

const NavbarLanding = () => {
  return (
    <nav className="flex justify-between items-center bg-transparent text-white px-6 py-4">
      <h1 className="text-2xl font-bold">
        <Link to="/" className="hover:text-gray-200 transition">EventChain</Link>
      </h1>

      <div className="space-x-6">
        <Link
          to="/"
          className="font-semibold hover:text-gray-200 transition"
        >
          Home
        </Link>
        <Link
          to="/login"
          className="font-semibold hover:text-gray-200 transition"
        >
          Login
        </Link>
        <Link
          to="/register"
          className="font-semibold hover:text-gray-200 transition"
        >
          Sign Up
        </Link>
      </div>
    </nav>
  );
};

export default NavbarLanding;
