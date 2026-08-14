import React, { useState, useEffect } from 'react';
import API from '../utils/api';

const TransactionForm = () => {
  const [eventId, setEventId] = useState('');
  const [category, setCategory] = useState('Logistics');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [events, setEvents] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const { data } = await API.get('/events');
        setEvents(data);
        if (data.length > 0) setEventId(data[0]._id);
      } catch (err) {
        console.error(err);
      }
    };
    fetchEvents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post('/transactions', { event: eventId, category, amount, description });
      setMsg('Transaction logged successfully!');
      setAmount(''); setDescription('');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 max-w-md">
      <h3 className="font-bold mb-2">Log Transaction</h3>
      {msg && <p className="text-green-500 mb-2">{msg}</p>}
      <label className="block mb-2">Event</label>
      <select value={eventId} onChange={e => setEventId(e.target.value)} className="w-full mb-2 p-2 border rounded">
        {events.map(ev => (
          <option key={ev._id} value={ev._id}>{ev.name}</option>
        ))}
      </select>

      <label className="block mb-2">Category</label>
      <select value={category} onChange={e => setCategory(e.target.value)} className="w-full mb-2 p-2 border rounded">
        <option>Logistics</option>
        <option>Hospitality</option>
        <option>Publicity</option>
        <option>Prizes</option>
      </select>

      <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} className="w-full mb-2 p-2 border rounded" required />
      <input type="text" placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} className="w-full mb-2 p-2 border rounded" required />

      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Add Transaction</button>
    </form>
  );
};

export default TransactionForm;
