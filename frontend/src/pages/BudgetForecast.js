import React, { useEffect, useState } from "react";
import axios from "axios";

const BudgetForecast = ({ eventId }) => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchBudgets = async () => {
    const res = await axios.get(`http://localhost:5000/api/budgets/${eventId}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    });
    setBudgets(res.data);
  };

  const handleForecast = async () => {
    setLoading(true);
    // Example historical data
    const historical_data = { logistics: 1000, hospitality: 500, publicity: 300 };
    await axios.post("http://localhost:5000/api/budgets/forecast", { event_id: eventId, historical_data }, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
    });
    fetchBudgets();
    setLoading(false);
  };

  useEffect(() => { fetchBudgets(); }, []);

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 border rounded shadow bg-white">
      <h2 className="text-2xl font-bold mb-4">Budget Forecast</h2>
      <button onClick={handleForecast} className="mb-4 p-2 bg-green-600 text-white rounded hover:bg-green-700">
        {loading ? "Forecasting..." : "Generate Forecast"}
      </button>
      <table className="w-full border-collapse border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2">Category</th>
            <th className="border p-2">Predicted Amount</th>
            <th className="border p-2">Actual Amount</th>
          </tr>
        </thead>
        <tbody>
          {budgets.map(b => (
            <tr key={b._id}>
              <td className="border p-2">{b.category}</td>
              <td className="border p-2">{b.predicted_amount || "-"}</td>
              <td className="border p-2">{b.actual_amount || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BudgetForecast;
