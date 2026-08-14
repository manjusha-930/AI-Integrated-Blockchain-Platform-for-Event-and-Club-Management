import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import API from "../utils/api";

export default function SponsorDashboard() {
  const [events, setEvents] = useState([]);
  const [amounts, setAmounts] = useState({}); // { eventId: pledgeAmount }

  const fetchEvents = async () => {
    try {
      const res = await API.get("/events");
      setEvents(res.data.filter(e => e.status === "Approved"));
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handlePledgeChange = (id, value) => {
    setAmounts({ ...amounts, [id]: value });
  };

  const handlePledge = async (id) => {
    const amount = Number(amounts[id]);
    if (!amount || amount <= 0) return alert("Enter valid amount");

    try {
      const res = await API.put(`/events/pledge/${id}`, { amount });
      setEvents(events.map(e => e._id === id ? res.data : e));
      setAmounts({ ...amounts, [id]: "" });
      alert(`₹${amount} pledged successfully!`);
    } catch (err) {
      console.error(err);
      alert("Failed to pledge");
    }
  };

  return (
    <div>
      <Navbar role="sponsor" />
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-4">Approved Events</h2>
        {events.length === 0 ? (
          <p>No approved events yet.</p>
        ) : (
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Event</th>
                <th className="border p-2">Date</th>
                <th className="border p-2">Budget</th>
                <th className="border p-2">Description</th>
                <th className="border p-2">Current Pledged</th>
                <th className="border p-2">Pledge</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e._id}>
                  <td className="border p-2">{e.name}</td>
                  <td className="border p-2">{e.date}</td>
                  <td className="border p-2">₹{e.budget}</td>
                  <td className="border p-2">{e.description}</td>
                  <td className="border p-2 font-semibold">₹{e.sponsorAmount || 0}</td>
                  <td className="border p-2 flex gap-2">
                    <input
                      type="number"
                      placeholder="₹ Amount"
                      value={amounts[e._id] || ""}
                      onChange={(ev) => handlePledgeChange(e._id, ev.target.value)}
                      className="border p-1 rounded w-24"
                    />
                    <button
                      onClick={() => handlePledge(e._id)}
                      className="bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700"
                    >
                      Pledge
                    </button>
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
