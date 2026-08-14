import React, { useEffect, useState } from "react";

const BlockchainLedger = () => {
  const [blocks, setBlocks] = useState([]);

  useEffect(() => {
    fetch("http://localhost:5000/api/transactions")
      .then((res) => res.json())
      .then((data) => setBlocks(data.blockchain))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="bg-gray-100 min-h-screen p-6">
      <h2 className="text-2xl font-bold text-blue-800 mb-4">Immutable Ledger</h2>
      <p className="text-gray-600 mb-6">
        All transactions are securely stored and verifiable.
      </p>
      <div className="space-y-4">
        {blocks.map((block, idx) => (
          <div key={idx} className="bg-white p-4 rounded-xl shadow-md border-l-4 border-blue-500">
            <h3 className="font-semibold text-lg text-gray-800">Block #{idx}</h3>
            <p><strong>Hash:</strong> {block.hash}</p>
            <p><strong>PrevHash:</strong> {block.previousHash}</p>
            <p><strong>Data:</strong> {JSON.stringify(block.data)}</p>
            <p><strong>Timestamp:</strong> {block.timestamp}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BlockchainLedger;
