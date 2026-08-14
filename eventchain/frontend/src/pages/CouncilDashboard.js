import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import API from "../utils/api";

export default function CouncilDashboard() {
  const [events, setEvents] = useState([]);
  const [notes, setNotes] = useState({}); // { eventId: note }

  const fetchEvents = async () => {
    try {
      const res = await API.get("/events");
      setEvents(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleStatus = async (id, status) => {
    try {
      const res = await API.put(`/events/council/${id}`, {
        status,
        councilNote: notes[id] || ""
      });
      setEvents(events.map(e => e._id === id ? res.data : e));
      setNotes({ ...notes, [id]: "" });
    } catch (err) {
      console.error(err);
      alert("Failed to update status");
    }
  };

  return (
    <div>
      <Navbar role="council" />
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-4">Events to Approve</h2>
        {events.length === 0 ? (
          <p>No events available</p>
        ) : (
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Event</th>
                <th className="border p-2">Date</th>
                <th className="border p-2">Budget</th>
                <th className="border p-2">Description</th>
                <th className="border p-2">Sponsor Amount</th>
                <th className="border p-2">Council Notes</th>
                <th className="border p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => {
                const overBudget = e.sponsorAmount > e.budget;
                const underBudget = e.sponsorAmount < e.budget;
                return (
                  <tr key={e._id} className={e.status === "Rejected" ? "bg-red-100" : ""}>
                    <td className="border p-2">{e.name}</td>
                    <td className="border p-2">{e.date}</td>
                    <td className="border p-2">₹{e.budget}</td>
                    <td className="border p-2">{e.description}</td>
                    <td className={`border p-2 font-semibold ${
                        overBudget ? "text-green-600" : underBudget ? "text-red-600" : ""
                      }`}>
                      ₹{e.sponsorAmount || 0}
                    </td>
                    <td className="border p-2">
                      <input
                        type="text"
                        placeholder="Add note"
                        value={notes[e._id] || e.councilNote || ""}
                        onChange={(ev) => setNotes({ ...notes, [e._id]: ev.target.value })}
                        className="border p-1 rounded w-full"
                      />
                    </td>
                    <td className="border p-2 flex gap-2">
                      <button
                        onClick={() => handleStatus(e._id, "Approved")}
                        className="bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleStatus(e._id, "Rejected")}
                        className="bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
