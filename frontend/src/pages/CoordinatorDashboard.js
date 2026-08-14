import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import API from "../utils/api";

export default function CoordinatorDashboard() {
  const [events, setEvents] = useState([]);
  const [latestNotes, setLatestNotes] = useState({});
  const [form, setForm] = useState({
    name: "",
    date: "",
    budget: "",
    description: "",
    budgetSplit: [{ category: "", amount: 0 }],
  });
  const [ledger, setLedger] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [splitError, setSplitError] = useState("");
  const [aiPred, setAiPred] = useState({});
  const [aiAlerts, setAiAlerts] = useState([]);

  // Fetch all events for coordinator
  const fetchEvents = async () => {
    try {
      const res = await API.get("/events");
      const data = res.data || [];
      setEvents(data);

      // detect updated notes
      const newNotes = {};
      data.forEach((e) => {
        if (
          latestNotes[e._id] &&
          latestNotes[e._id] !== e.councilNote &&
          e.councilNote
        ) {
          newNotes[e._id] = "updated";
          setTimeout(() => {
            setLatestNotes((prev) => ({ ...prev, [e._id]: "" }));
          }, 2500);
        } else if (e.councilNote) {
          newNotes[e._id] = e.councilNote;
        }
      });
      setLatestNotes((prev) => ({ ...prev, ...newNotes }));
    } catch (err) {
      console.error("Failed to fetch events:", err);
    }
  };

  // Fetch immutable ledger
  const fetchLedger = async () => {
    try {
      const res = await API.get("/transactions");
      setLedger(res.data || []);
    } catch (err) {
      console.error("Failed to fetch ledger:", err);
    }
  };

  // 🧠 Fetch AI predictions from backend
  const fetchAIPrediction = async () => {
    try {
      const res = await API.get("/events/ai/predict");
      setAiPred(res.data.prediction || {});
    } catch (err) {
      console.error("AI prediction fetch failed:", err);
    }
  };

  useEffect(() => {
    fetchEvents();
    fetchLedger();
    fetchAIPrediction();
    const interval = setInterval(fetchEvents, 4000);
    return () => clearInterval(interval);
  }, []);

  // handle form input changes
  const handleInput = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // update specific split field
  const updateSplit = (idx, field, value) => {
    const newSplit = [...form.budgetSplit];
    newSplit[idx] = {
      ...newSplit[idx],
      [field]: field === "amount" ? Number(value || 0) : value,
    };
    setForm({ ...form, budgetSplit: newSplit });
  };

  // add / remove rows
  const addSplitRow = () =>
    setForm({
      ...form,
      budgetSplit: [...form.budgetSplit, { category: "", amount: 0 }],
    });

  const removeSplitRow = (idx) => {
    const newSplit = form.budgetSplit.filter((_, i) => i !== idx);
    setForm({ ...form, budgetSplit: newSplit });
  };

  // 💡 Apply AI suggestions automatically + trigger real-time feedback
  const applyAIPrediction = () => {
    if (!form.budget || Object.keys(aiPred).length === 0) {
      alert("⚠️ Please enter total budget and wait for AI predictions first.");
      return;
    }

    const newSplit = Object.entries(aiPred).map(([category, percentage]) => ({
      category,
      amount: Math.round((percentage / 100) * Number(form.budget)),
    }));

    // update form
    setForm({ ...form, budgetSplit: newSplit });

    // 🧠 instantly trigger new AI deviation alerts
    const newAlerts = newSplit.map((s) => {
      const predicted = aiPred[s.category];
      if (!predicted) return null;

      const actualPct = ((s.amount / form.budget) * 100).toFixed(1);
      const diff = Math.abs(predicted - actualPct);
      let level, msg;

      if (diff > 25) {
        level = "high";
        msg = `🔴 ${s.category} deviates by ${diff.toFixed(1)}% (expected ${predicted}%)`;
      } else if (diff > 10) {
        level = "medium";
        msg = `🟡 ${s.category} deviates by ${diff.toFixed(1)}% (expected ${predicted}%)`;
      } else {
        level = "low";
        msg = `🟢 ${s.category} aligns closely with AI prediction (${predicted}%)`;
      }
      return { level, msg };
    }).filter(Boolean);

    setAiAlerts(newAlerts);
    alert("🤖 AI Suggested Split Applied!");
  };

  const clearForm = () => {
    setForm({
      name: "",
      date: "",
      budget: "",
      description: "",
      budgetSplit: [{ category: "", amount: 0 }],
    });
    setEditingId(null);
    setSplitError("");
  };

  // create or update event
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    const totalSplit = form.budgetSplit.reduce(
      (sum, s) => sum + (Number(s.amount) || 0),
      0
    );
    const remaining = Number(form.budget || 0) - totalSplit;

    if (remaining !== 0) {
      setSplitError(
        `⚠️ Remaining ₹${remaining}. Split must equal total ₹${form.budget}.`
      );
      return;
    }

    try {
      const payload = {
        name: form.name,
        date: form.date,
        budget: Number(form.budget),
        description: form.description,
        budgetSplit: form.budgetSplit.filter(
          (s) => s.category && s.amount > 0
        ),
      };

      if (editingId) {
        const res = await API.put(`/events/${editingId}`, payload);
        setEvents(events.map((ev) => (ev._id === editingId ? res.data : ev)));
        alert("✅ Event updated successfully!");
      } else {
        const res = await API.post("/events", payload);
        setEvents([...events, res.data]);
        alert("✅ Event created successfully!");
      }
      clearForm();
    } catch (err) {
      console.error("Event save error:", err);
      alert("❌ Failed to save event");
    }
  };

  // edit / delete
  const handleEdit = (event) => {
    setEditingId(event._id);
    setForm({
      name: event.name || "",
      date: event.date || "",
      budget: event.budget || "",
      description: event.description || "",
      budgetSplit:
        event.budgetSplit && event.budgetSplit.length
          ? event.budgetSplit
          : [{ category: "", amount: 0 }],
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this event?")) return;
    try {
      await API.delete(`/events/${id}`);
      setEvents(events.filter((e) => e._id !== id));
      alert("🗑️ Event deleted");
    } catch (err) {
      console.error("Delete failed:", err);
      alert("❌ Failed to delete event");
    }
  };

  const totalSplit = form.budgetSplit.reduce(
    (sum, s) => sum + (Number(s.amount) || 0),
    0
  );
  const remainingAmount = Number(form.budget || 0) - totalSplit;

  // 🧠 Compare manual split with AI predictions
  useEffect(() => {
    if (!form.budget || !form.budgetSplit.length || !aiPred) return;

    const newAlerts = form.budgetSplit.map((s) => {
      const predicted = aiPred[s.category];
      if (!predicted) return null;

      const actualPct = ((s.amount / form.budget) * 100).toFixed(1);
      const diff = Math.abs(predicted - actualPct);
      let level, msg;

      if (diff > 25) {
        level = "high";
        msg = `🔴 ${s.category} deviates by ${diff.toFixed(1)}% (expected ${predicted}%)`;
      } else if (diff > 10) {
        level = "medium";
        msg = `🟡 ${s.category} deviates by ${diff.toFixed(1)}% (expected ${predicted}%)`;
      } else {
        level = "low";
        msg = `🟢 ${s.category} aligns closely with AI prediction (${predicted}%)`;
      }
      return { level, msg };
    }).filter(Boolean);

    setAiAlerts(newAlerts);
  }, [form.budgetSplit, form.budget, aiPred]);

  const myEventIds = events.map((e) => e._id);
  const filteredLedger = (ledger || []).filter(
    (b) => b && b.data && myEventIds.includes(b.data.eventId)
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar role="coordinator" />
      <div className="max-w-6xl mx-auto p-6">
        <h1 className="text-3xl font-extrabold text-blue-700 mb-6 text-center">
          Coordinator Dashboard
        </h1>

        {/* Create / Edit Form */}
        <div className="bg-white shadow-lg rounded-2xl p-6 mb-6 border border-gray-200">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">
            {editingId ? "Edit Event" : "Create New Event"}
          </h2>

          <form
            onSubmit={handleCreateEvent}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <input
              type="text"
              name="name"
              placeholder="Event Name"
              value={form.name}
              onChange={handleInput}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-400"
              required
            />
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleInput}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-400"
              required
            />
            <input
              type="number"
              name="budget"
              placeholder="Budget (₹)"
              value={form.budget}
              onChange={handleInput}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-400"
              required
            />
            <input
              type="text"
              name="description"
              placeholder="Description"
              value={form.description}
              onChange={handleInput}
              className="p-3 border rounded-lg focus:ring-2 focus:ring-blue-400 col-span-2"
              required
            />

            {/* Dynamic Budget Split */}
            <div className="col-span-2">
              <h3 className="font-semibold mb-2">Budget Split</h3>

              {form.budgetSplit.map((s, idx) => (
                <div key={idx} className="flex gap-2 mb-2">
                  <input
                    value={s.category}
                    onChange={(ev) =>
                      updateSplit(idx, "category", ev.target.value)
                    }
                    className="flex-1 p-2 border rounded"
                    placeholder="Category"
                  />
                  <input
                    value={s.amount}
                    onChange={(ev) =>
                      updateSplit(idx, "amount", ev.target.value)
                    }
                    type="number"
                    className="w-28 p-2 border rounded"
                    placeholder="₹"
                  />
                  {form.budgetSplit.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSplitRow(idx)}
                      className="bg-red-500 text-white px-3 rounded hover:bg-red-600"
                    >
                      ❌
                    </button>
                  )}
                </div>
              ))}

              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={addSplitRow}
                  className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
                >
                  ➕ Add Category
                </button>

                {/* 💡 Apply AI Recommendation */}
                {Object.keys(aiPred).length > 0 && (
                  <button
                    type="button"
                    onClick={applyAIPrediction}
                    className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
                  >
                    💡 Apply AI Suggested Split
                  </button>
                )}
              </div>

              {/* AI Recommendations */}
              {Object.keys(aiPred).length > 0 && (
                <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-800">
                  <strong>🤖 AI Recommended Split:</strong>
                  <ul className="ml-4 list-disc">
                    {Object.entries(aiPred).map(([cat, val]) => (
                      <li key={cat}>
                        {cat}: {val}%
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-gray-600 mt-1">
                    Click “💡 Apply AI Suggested Split” to auto-fill these categories.
                  </p>
                </div>
              )}

              {/* AI Alerts */}
              {aiAlerts.length > 0 && (
                <div className="mt-3 p-3 bg-gray-50 border-l-4 border-blue-400 rounded-lg shadow-sm text-sm">
                  <strong className="block mb-1 text-blue-800">
                    AI Budget Feedback:
                  </strong>
                  <ul className="ml-4 list-disc space-y-1">
                    {aiAlerts.map((a, i) => (
                      <li
                        key={i}
                        className={
                          a.level === "high"
                            ? "text-red-600 font-semibold"
                            : a.level === "medium"
                            ? "text-yellow-600"
                            : "text-green-700"
                        }
                      >
                        {a.msg}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Totals */}
              <div className="text-sm mt-3 font-medium">
                <div>
                  <strong>Total Split:</strong> ₹{totalSplit} / ₹
                  {form.budget || 0}
                </div>
                <div
                  className={`mt-1 ${
                    remainingAmount < 0
                      ? "text-red-600"
                      : remainingAmount > 0
                      ? "text-yellow-600"
                      : "text-green-600"
                  }`}
                >
                  {remainingAmount < 0
                    ? `⚠️ Over-allocated by ₹${Math.abs(remainingAmount)}`
                    : remainingAmount > 0
                    ? `💰 ₹${remainingAmount} remaining to allocate`
                    : "✅ Split perfectly matches the budget!"}
                </div>
              </div>

              {splitError && (
                <div className="text-red-600 text-sm mt-2">{splitError}</div>
              )}
            </div>

            <button
              type="submit"
              className="col-span-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-semibold"
            >
              {editingId ? "Save Changes" : "➕ Create Event"}
            </button>
          </form>
        </div>

        {/* Events Table */}
        <div className="bg-white shadow-md rounded-2xl p-6 border border-gray-200 mb-10">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">
            My Events
          </h2>

          {events.length === 0 ? (
            <p className="text-gray-500">No events created yet.</p>
          ) : (
            <table className="w-full border-collapse border text-sm">
              <thead className="bg-blue-100">
                <tr>
                  <th className="border p-2">Event</th>
                  <th className="border p-2">Date</th>
                  <th className="border p-2">Budget</th>
                  <th className="border p-2">Description</th>
                  <th className="border p-2">Sponsor Amount</th>
                  <th className="border p-2">Council Note</th>
                  <th className="border p-2">Status</th>
                  <th className="border p-2">Budget Split</th>
                  <th className="border p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((e) => (
                  <tr key={e._id} className="text-center">
                    <td className="border p-2">{e.name}</td>
                    <td className="border p-2">
                      {new Date(e.date).toLocaleDateString()}
                    </td>
                    <td className="border p-2">₹{e.budget}</td>
                    <td className="border p-2">{e.description}</td>
                    <td className="border p-2 text-green-700 font-semibold">
                      ₹{e.sponsorAmount || 0}
                    </td>
                    <td className="border p-2 text-left text-sm">
                      {e.councilNote ? (
                        <div>
                          {e.councilNote}
                          {latestNotes[e._id] === "updated" && (
                            <span className="ml-2 text-green-600 font-semibold text-xs">
                              🟢 Note Updated
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic">No note</span>
                      )}
                    </td>
                    <td className="border p-2">{e.status || "Pending"}</td>
                    <td className="border p-2 text-left">
                                            {Array.isArray(e.budgetSplit) && e.budgetSplit.length ? (
                        <ul className="text-sm">
                          {e.budgetSplit.map((s, i) => (
                            <li key={i}>
                              {s.category}: ₹{s.amount}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-xs text-gray-500">No split</span>
                      )}
                    </td>

                    <td className="border p-2 flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(e)}
                        disabled={e.status !== "Pending"}
                        className={`px-3 py-1 rounded ${
                          e.status === "Pending"
                            ? "bg-yellow-500 hover:bg-yellow-600"
                            : "bg-gray-200 cursor-not-allowed"
                        }`}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(e._id)}
                        disabled={e.status !== "Pending"}
                        className={`px-3 py-1 rounded ${
                          e.status === "Pending"
                            ? "bg-red-500 hover:bg-red-600"
                            : "bg-gray-200 cursor-not-allowed"
                        }`}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Immutable Ledger */}
        <h2 className="text-2xl font-bold text-blue-700 mb-4 text-center">
          Immutable Ledger (My Event Transactions)
        </h2>

        {filteredLedger.length === 0 ? (
          <p className="text-gray-600 text-center">
            No transactions for your events yet.
          </p>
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
                </tr>
              </thead>
              <tbody>
                {filteredLedger.map((b, i) => (
                  <tr key={i} className="text-center">
                    <td className="border p-2">{b.index ?? i}</td>
                    <td className="border p-2">
                      {b.data?.eventName || b.data?.eventId}
                    </td>
                    <td className="border p-2">
                      {b.data?.sponsorName || "Anonymous"}
                    </td>
                    <td className="border p-2 text-green-700 font-semibold">
                      ₹{b.data?.amount}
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