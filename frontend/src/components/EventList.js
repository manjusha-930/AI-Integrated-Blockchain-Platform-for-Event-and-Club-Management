import React, { useEffect, useState } from 'react';
import API from '../utils/api';

const EventList = () => {
  const [events,setEvents] = useState([]);

  const fetchEvents = async ()=>{
    const { data } = await API.get('/events');
    setEvents(data);
  }

  useEffect(()=>{
    fetchEvents();
  },[]);

  return (
    <div className="bg-white p-4 rounded shadow max-w-lg">
      <h3 className="font-bold mb-2">Events</h3>
      <ul>
        {events.map(ev=>(
          <li key={ev._id} className="border-b py-2">
            {ev.name} - {new Date(ev.date).toLocaleDateString()} - Budget: ₹{ev.budget}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default EventList;
