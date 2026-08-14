import React, { useState } from 'react';
import API from '../utils/api';

const EventForm = () => {
  const [name,setName] = useState('');
  const [date,setDate] = useState('');
  const [budget,setBudget] = useState('');

  const handleSubmit = async (e)=>{
    e.preventDefault();
    try{
      await API.post('/events',{ name,date,budget });
      alert("Event created successfully!");
      setName(""); setDate(""); setBudget("");
    }catch(err){
      console.error(err);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow mb-6 max-w-md">
      <h3 className="font-bold mb-2">Create Event</h3>
      <input type="text" placeholder="Event Name" value={name} onChange={e=>setName(e.target.value)} className="w-full p-2 mb-2 border rounded"/>
      <input type="date" value={date} onChange={e=>setDate(e.target.value)} className="w-full p-2 mb-2 border rounded"/>
      <input type="number" placeholder="Budget" value={budget} onChange={e=>setBudget(e.target.value)} className="w-full p-2 mb-2 border rounded"/>
      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Add Event</button>
    </form>
  );
};

export default EventForm;
