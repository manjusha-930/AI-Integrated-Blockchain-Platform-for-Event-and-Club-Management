import React from 'react';
import NavbarLanding from "../components/NavbarLanding";
import { Link } from 'react-router-dom';


const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-500 to-indigo-600 text-white flex flex-col">
      <NavbarLanding />
      <main className="flex-grow flex flex-col justify-center items-center text-center px-6 md:px-20">
        <h2 className="text-4xl md:text-5xl font-extrabold mb-6">Transparent & Intelligent Fund Management for Student Events</h2>
        <p className="text-lg md:text-xl mb-8 leading-relaxed">
          EventChain is a MERN-based platform integrating <span className="font-bold">Blockchain</span> and <span className="font-bold">AI</span> to ensure transparency, secure transactions, and intelligent budget forecasting for student clubs and academic events.
        </p>
        <div className="space-x-4">
          <Link to="/register" className="bg-white text-blue-600 px-6 py-3 rounded font-bold hover:bg-gray-100 transition">
            Get Started
          </Link>
          <Link to="/login" className="border border-white px-6 py-3 rounded font-bold hover:bg-white hover:text-blue-600 transition">
            Login
          </Link>
        </div>
      </main>

      {/* Features Section */}
      <section className="bg-white text-gray-800 py-16 px-6 md:px-20">
        <h3 className="text-3xl font-bold text-center mb-12 text-blue-600">Why EventChain?</h3>
        <div className="grid md:grid-cols-3 gap-8 text-center">
          <div className="p-6 border rounded shadow hover:shadow-lg transition">
            <h4 className="font-bold text-xl mb-2">Immutable Ledger</h4>
            <p>All transactions are stored on blockchain, verifiable and tamper-proof.</p>
          </div>
          <div className="p-6 border rounded shadow hover:shadow-lg transition">
            <h4 className="font-bold text-xl mb-2">AI Budget Forecasting</h4>
            <p>Predict expenses and monitor spending trends in real-time for smart financial planning.</p>
          </div>
          <div className="p-6 border rounded shadow hover:shadow-lg transition">
            <h4 className="font-bold text-xl mb-2">Transparent & Trustworthy</h4>
            <p>Enhances accountability among coordinators, sponsors, and councils, reducing disputes and mismanagement.</p>
          </div>
        </div>
      </section>

      <footer className="bg-blue-700 text-white text-center py-6 mt-auto">
        <p>© 2025 EventChain. Built with MERN, AI, and Blockchain.</p>
      </footer>
    </div>
  );
};

export default Landing;
