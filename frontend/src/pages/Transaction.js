import React, { useState, useEffect } from "react";
import { useParams, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../utils/api";

export default function Transaction() {
  const { eventId } = useParams();
  const location = useLocation();
  const eventName = location.state?.eventName || "Event Transactions";
  const [transactions, setTransactions] = useState([]);
  const [form, setForm] = useState({
    amount: "",
    category: "",
    description: ""
  });

  const fetchTransactions = async () => {
    try {
      const res = await API.get(`/transactions/${eventId}`);
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleInput = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await API.post("/transactions", {
        event_id: eventId,
        ...form
      });
      alert("Transaction added!");
      setForm({ amount: "", category: "", description: "" });
      fetchTransactions();
    } catch (err) {
      console.error(err);
      alert("Failed to add transaction");
    }
  };

  return (
    <div>
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-4">{eventName}</h2>

        <form onSubmit={handleAdd} className="space-y-3 mb-6">
          <input
            type="number"
            name="amount"
            placeholder="Amount"
            value={form.amount}
            onChange={handleInput}
            className="w-full p-2 border rounded"
            required
          />
          <input
            type="text"
            name="category"
            placeholder="Category"
            value={form.category}
            onChange={handleInput}
            className="w-full p-2 border rounded"
            required
          />
          <input
            type="text"
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleInput}
            className="w-full p-2 border rounded"
            required
          />
          <button className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            Add Transaction
          </button>
        </form>

        <h2 className="text-xl font-bold mb-2">All Transactions</h2>
        {transactions.length === 0 ? (
          <p>No transactions yet.</p>
        ) : (
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Amount</th>
                <th className="border p-2">Category</th>
                <th className="border p-2">Description</th>
                <th className="border p-2">Date</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((t) => (
                <tr key={t._id}>
                  <td className="border p-2">₹{t.amount}</td>
                  <td className="border p-2">{t.category}</td>
                  <td className="border p-2">{t.description}</td>
                  <td className="border p-2">
                    {new Date(t.timestamp).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
