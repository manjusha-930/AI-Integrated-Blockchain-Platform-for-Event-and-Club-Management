import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import API from "../utils/api";

export default function CouncilDashboard() {
  const [events, setEvents] = useState([]);
  const [notes, setNotes] = useState({});
  const [ledger, setLedger] = useState([]);
  const [saveStatus, setSaveStatus] = useState({});

  const fetchEvents = async () => {
    try {
      const res = await API.get("/events");
      setEvents(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLedger = async () => {
    try {
      const res = await API.get("/transactions");
      setLedger(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchEvents();
    fetchLedger();
  }, []);

  // debounce utility
  const debounce = (fn, delay) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  };

  // auto-save note
  const saveCouncilNote = async (id, noteText) => {
    try {
      setSaveStatus((prev) => ({ ...prev, [id]: "Saving..." }));
      await API.put(`/events/council/${id}`, { councilNote: noteText });
      setEvents((prev) =>
        prev.map((e) => (e._id === id ? { ...e, councilNote: noteText } : e))
      );
      setSaveStatus((prev) => ({ ...prev, [id]: "Saved ✅" }));
      setTimeout(() => {
        setSaveStatus((prev) => ({ ...prev, [id]: "" }));
      }, 1200);
    } catch (err) {
      console.error("Note save failed:", err);
      setSaveStatus((prev) => ({ ...prev, [id]: "❌ Error" }));
    }
  };

  const debouncedSave = debounce(saveCouncilNote, 800);

  const handleNoteChange = (id, value) => {
    setNotes((prev) => ({ ...prev, [id]: value }));
    debouncedSave(id, value);
  };

const handleStatus = async (id, status) => {
  try {
    // ✅ Keep the existing note if not being edited
    const noteToSend =
      notes[id] !== undefined
        ? notes[id]
        : events.find((e) => e._id === id)?.councilNote || "";

    const res = await API.put(`/events/council/${id}`, {
      status,
      councilNote: noteToSend,
    });

    // ✅ Update event list
    setEvents(events.map((e) => (e._id === id ? res.data : e)));

    // ✅ Keep the note in local state (don’t clear it)
    setNotes((prev) => ({ ...prev, [id]: noteToSend }));
  } catch (err) {
    console.error(err);
    alert("Failed to update status");
  }
};
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role="council" />
      <div className="max-w-7xl mx-auto p-6">
        <h1 className="text-3xl font-extrabold text-blue-700 mb-6 text-center">
          Council Dashboard
        </h1>

        {events.length === 0 ? (
          <p className="text-gray-600 text-center">No events available</p>
        ) : (
          <div className="overflow-x-auto mb-10">
            <table className="w-full border-collapse border text-sm shadow-lg rounded-lg overflow-hidden">
              <thead className="bg-blue-100 text-blue-800">
                <tr>
                  <th className="border p-2">Event</th>
                  <th className="border p-2">Description</th>
                  <th className="border p-2">Date</th>
                  <th className="border p-2">Budget</th>
                  <th className="border p-2">Budget Split</th>
                  <th className="border p-2">Sponsor Amount</th>
                  <th className="border p-2">Council Note</th>
                  <th className="border p-2">Action</th>
                  <th className="border p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => {
                  const hasPledges = (e.sponsorAmount || 0) > 0;
                  return (
                    <tr key={e._id} className="text-center hover:bg-gray-50">
                      <td className="border p-2 font-medium">{e.name}</td>
                      <td className="border p-2 text-gray-700">
                        {e.description}
                      </td>
                      <td className="border p-2">{e.date}</td>
                      <td className="border p-2 text-blue-700 font-semibold">
                        ₹{e.budget}
                      </td>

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
                      </td>

                      {/* Auto-save note input */}
                      <td className="border p-2">
                        <input
                          type="text"
                          placeholder="Add note"
                          value={notes[e._id] ?? e.councilNote ?? ""}
                          onChange={(ev) =>
                            handleNoteChange(e._id, ev.target.value)
                          }
                          className="border p-1 rounded w-full focus:ring-2 focus:ring-blue-400"
                        />
                        {saveStatus[e._id] && (
                          <div
                            className={`text-xs mt-1 ${
                              saveStatus[e._id].includes("Error")
                                ? "text-red-500"
                                : "text-green-600"
                            }`}
                          >
                            {saveStatus[e._id]}
                          </div>
                        )}
                      </td>

                      <td className="border p-2 flex justify-center gap-2">
                        <button
                          onClick={() => handleStatus(e._id, "Approved")}
                          disabled={hasPledges}
                          className={`px-3 py-1 rounded ${
                            hasPledges
                              ? "bg-gray-200 cursor-not-allowed"
                              : "bg-green-500 hover:bg-green-600 text-white"
                          }`}
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatus(e._id, "Rejected")}
                          disabled={hasPledges}
                          className={`px-3 py-1 rounded ${
                            hasPledges
                              ? "bg-gray-200 cursor-not-allowed"
                              : "bg-red-500 hover:bg-red-600 text-white"
                          }`}
                        >
                          Reject
                        </button>
                      </td>

                      <td className="border p-2">
                        {e.status === "Approved" ? (
                          <span className="inline-block px-3 py-1 rounded-full bg-green-100 text-green-800 font-semibold">
                            Approved
                          </span>
                        ) : e.status === "Rejected" ? (
                          <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-800 font-semibold">
                            Rejected
                          </span>
                        ) : (
                          <span className="inline-block px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 font-semibold">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {/* Immutable Ledger */}
<h2 className="text-2xl font-bold text-blue-700 mb-4 text-center">
  Immutable Ledger (Blockchain Transactions)
</h2>

{!ledger || ledger.length === 0 ? (
  <p className="text-gray-600 text-center">
    No transactions recorded yet.
  </p>
) : (
  <div className="overflow-x-auto">
    <table className="w-full border-collapse border text-sm shadow-md rounded-lg">
      <thead className="bg-gray-200 text-gray-800">
        <tr>
          <th className="border p-2">#</th>
          <th className="border p-2">Event Name</th>
          <th className="border p-2">Sponsor</th>
          <th className="border p-2">Amount</th>
          <th className="border p-2">Timestamp</th>
        </tr>
      </thead>
      <tbody>
        {(ledger || [])
          .filter((b) => b && b.data)
          .map((b, i) => (
            <tr key={i} className="text-center hover:bg-gray-50">
              <td className="border p-2">{b.index ?? i}</td>
              <td className="border p-2 font-medium text-blue-700">
                {b.data?.eventName || b.data?.eventId || "N/A"}
              </td>
              <td className="border p-2 text-gray-800">
                {b.data?.sponsorName || "Anonymous"}
              </td>
              <td className="border p-2 text-green-700 font-semibold">
                ₹{b.data?.amount || 0}
              </td>
              <td className="border p-2">
                {b.timestamp
                  ? new Date(b.timestamp).toLocaleString()
                  : "N/A"}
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