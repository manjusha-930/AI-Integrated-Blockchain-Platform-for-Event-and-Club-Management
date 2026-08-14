import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import API from "../utils/api";

export default function CoordinatorDashboard() {
  const [events, setEvents] = useState([]);
  const [form, setForm] = useState({
    name: "",
    date: "",
    budget: "",
    description: ""
  });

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

  const handleInput = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const res = await API.post("/events", {
        name: form.name,
        date: form.date,
        budget: Number(form.budget),
        description: form.description
      });
      setEvents([...events, res.data]);
      setForm({ name: "", date: "", budget: "", description: "" });
      alert("Event created successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to create event");
    }
  };

  return (
    <div>
      <Navbar role="coordinator" />
      <div className="max-w-4xl mx-auto p-6">
        <h2 className="text-2xl font-bold mb-4">Create Event</h2>
        <form onSubmit={handleCreateEvent} className="space-y-3 mb-6">
          <input
            type="text"
            name="name"
            placeholder="Event Name"
            value={form.name}
            onChange={handleInput}
            className="w-full p-2 border rounded"
            required
          />
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleInput}
            className="w-full p-2 border rounded"
            required
          />
          <input
            type="number"
            name="budget"
            placeholder="Budget"
            value={form.budget}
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
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Create Event
          </button>
        </form>

        <h2 className="text-xl font-bold mb-2">My Events</h2>
        {events.length === 0 ? (
          <p>No events created yet.</p>
        ) : (
          <table className="w-full border-collapse border border-gray-300 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Event</th>
                <th className="border p-2">Date</th>
                <th className="border p-2">Budget</th>
                <th className="border p-2">Description</th>
                <th className="border p-2">Sponsor Amount</th>
                <th className="border p-2">Status</th>
                <th className="border p-2">Council Notes</th>
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e._id}>
                  <td className="border p-2">{e.name}</td>
                  <td className="border p-2">{e.date}</td>
                  <td className="border p-2">₹{e.budget}</td>
                  <td className="border p-2">{e.description}</td>
                  <td className="border p-2 font-semibold">
                    ₹{e.sponsorAmount || 0}
                  </td>
                  <td className="border p-2">{e.status || "Pending"}</td>
                  <td className="border p-2">{e.councilNote || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
