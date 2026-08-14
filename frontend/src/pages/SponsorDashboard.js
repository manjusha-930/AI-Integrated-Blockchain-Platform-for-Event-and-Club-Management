import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import API from "../utils/api";

export default function SponsorDashboard() {
  const [events, setEvents] = useState([]);
  const [amounts, setAmounts] = useState({});
  const [ledger, setLedger] = useState([]); // 🧩 Immutable ledger blocks

  // Fetch events
  const fetchEvents = async () => {
    try {
      const res = await API.get("/events");
      setEvents(res.data.filter((e) => e.status === "Approved"));
    } catch (err) {
      console.error("Error fetching events:", err);
    }
  };

  // Fetch immutable ledger
  const fetchLedger = async () => {
    try {
      const res = await API.get("/transactions");
      setLedger(res.data); // assuming backend returns blockchain array
    } catch (err) {
      console.error("Error fetching blockchain ledger:", err);
    }
  };

  useEffect(() => {
    fetchEvents();
    fetchLedger();
  }, []);

  const handlePledgeChange = (id, value) => {
    setAmounts({ ...amounts, [id]: value });
  };

  const handlePledge = async (id) => {
    const amount = Number(amounts[id]);
    const event = events.find((e) => e._id === id);

    if (!amount || amount <= 0) {
      alert("⚠️ Please enter a valid pledge amount.");
      return;
    }

    const remainingBudget = event.budget - (event.sponsorAmount || 0);
    if (amount > remainingBudget) {
      alert(
        `⚠️ You cannot pledge more than the remaining budget of ₹${remainingBudget}.`
      );
      return;
    }

    try {
      // Step 1: Update event pledge info
      const res = await API.put(`/events/pledge/${id}`, { amount });
      const updatedEvent = res.data;
      setEvents(events.map((e) => (e._id === id ? updatedEvent : e)));
      setAmounts({ ...amounts, [id]: "" });

      // Step 2: Record transaction in blockchain
      const transaction = {
        eventId: id,
        sponsorName: localStorage.getItem("sponsorName") || "Anonymous Sponsor",
        amount,
        description: `Pledge made for event: ${updatedEvent.name}`,
      };

      const txRes = await API.post("/transactions/add", transaction);

      if (txRes.status === 200 || txRes.status === 201) {
        fetchLedger(); // refresh immutable ledger
        alert(
          `✅ ₹${amount} pledged successfully! Transaction recorded on the immutable ledger.`
        );
      } else {
        alert("⚠️ Pledge succeeded, but transaction could not be recorded.");
      }
    } catch (err) {
      console.error("❌ Error while pledging:", err);
      alert("❌ Failed to process pledge. Please try again later.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role="sponsor" /> {/* Keeps your existing logout button */}

      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-3xl font-extrabold text-blue-700 mb-6 text-center">
          Sponsor Dashboard
        </h1>

        {/* Event Pledge Table */}
        {events.length === 0 ? (
          <p className="text-gray-600 text-center">No approved events yet.</p>
        ) : (
          <table className="w-full border-collapse border text-sm shadow-md rounded-lg overflow-hidden mb-10">
            <thead className="bg-blue-100">
              <tr>
                <th className="border p-2">Event</th>
                <th className="border p-2">Date</th>
                <th className="border p-2">Budget</th>
                <th className="border p-2">Description</th>
                 <th className="border p-2">Budget Split</th>
                <th className="border p-2">Current Pledged</th>
                <th className="border p-2">Pledge</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => {
                const remaining = e.budget - (e.sponsorAmount || 0);
                return (
                  <tr key={e._id} className="text-center">
                    <td className="border p-2">{e.name}</td>
                    <td className="border p-2">
                      {new Date(e.date).toLocaleDateString()}
                    </td>
                    <td className="border p-2 font-semibold text-blue-700">
                      ₹{e.budget}
                    </td>
                    <td className="border p-2">{e.description}</td>
                    <td className="border p-2 text-left">
  {Array.isArray(e.budgetSplit) && e.budgetSplit.length ? (
    <ul className="text-xs text-gray-700">
      {e.budgetSplit.map((b, i) => (
        <li key={i}>
          {b.category}: ₹{b.amount}
        </li>
      ))}
    </ul>
  ) : (
    <span className="text-gray-400 italic">No split</span>
  )}
</td>
                    <td className="border p-2 text-green-700 font-semibold">
                      ₹{e.sponsorAmount || 0}
                      <div className="text-xs text-gray-500">
                        Remaining: ₹{remaining}
                      </div>
                    </td>
                    <td className="border p-2 flex justify-center gap-2">
                      <input
                        type="number"
                        placeholder="₹ Amount"
                        value={amounts[e._id] || ""}
                        onChange={(ev) =>
                          handlePledgeChange(e._id, ev.target.value)
                        }
                        className="border p-2 rounded w-28 focus:ring-2 focus:ring-green-400"
                      />
                      <button
                        onClick={() => handlePledge(e._id)}
                        className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700 transition"
                      >
                        Pledge
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

{/* Immutable Ledger Section */}
<h2 className="text-2xl font-bold text-blue-700 mb-4 text-center">
  Immutable Ledger (Blockchain Transactions)
</h2>

{!ledger || ledger.length === 0 ? (
  <p className="text-gray-600 text-center">No transactions recorded yet.</p>
) : (
  <div className="overflow-x-auto">
    <table className="w-full border-collapse border text-sm shadow-md rounded-lg">
      <thead className="bg-gray-200">
        <tr>
          <th className="border p-2">#</th>
          <th className="border p-2">Event</th>
          <th className="border p-2">Sponsor</th>
          <th className="border p-2">Amount</th>
          <th className="border p-2">Timestamp</th>
          <th className="border p-2">Hash</th>
          <th className="border p-2">Prev Hash</th>
        </tr>
      </thead>
      <tbody>
        {(ledger || [])
          .filter((b) => b && b.data) // ✅ ignore undefined or empty blocks
          .map((block, i) => (
            <tr key={i} className="text-center">
              <td className="border p-2">{block.index ?? i}</td>
              <td className="border p-2">
                {block.data?.eventId || "N/A"}
              </td>
              <td className="border p-2">
                {block.data?.sponsorName || "N/A"}
              </td>
              <td className="border p-2 text-green-700 font-semibold">
                ₹{block.data?.amount || 0}
              </td>
              <td className="border p-2">
                {block.timestamp
                  ? new Date(block.timestamp).toLocaleString()
                  : "N/A"}
              </td>
              <td className="border p-2 text-xs break-all">
                {block.hash || "N/A"}
              </td>
              <td className="border p-2 text-xs break-all">
                {block.previousHash || "N/A"}
              </td>
            </tr>
          ))}
      </tbody>
    </table>
  </div>
)}
      </div>
    </div>
  );
}




