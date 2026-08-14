import React, { useEffect, useState } from 'react';
import API from '../utils/api';

const TransactionList = () => {
  const [transactions,setTransactions] = useState([]);

  const fetchTransactions = async ()=>{
    const { data } = await API.get('/transactions');
    setTransactions(data);
  }

  useEffect(()=>{
    fetchTransactions();
  },[]);

  return (
    <div className="bg-white p-4 rounded shadow max-w-lg">
      <h3 className="font-bold mb-2">Transactions</h3>
      <ul>
        {transactions.map(tx=>(
          <li key={tx._id} className="border-b py-2">
            {tx.category} - ₹{tx.amount} on {new Date(tx.date).toLocaleDateString()} - {tx.description}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TransactionList;
