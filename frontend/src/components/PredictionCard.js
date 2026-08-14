import React from 'react';

const PredictionCard = ({ category, predicted, actual }) => {
  const variance = actual - predicted;
  const alert = variance > 0;

  return (
    <div className={`p-4 rounded shadow max-w-sm ${alert ? 'border-red-500 border-2' : 'border-green-500 border'}`}>
      <h3 className="font-bold text-xl mb-2">{category}</h3>
      <p>Predicted Budget: ₹{predicted}</p>
      <p>Actual Spending: ₹{actual}</p>
      {alert && <p className="text-red-600 font-bold mt-2">Alert: Overspending!</p>}
      {!alert && <p className="text-green-600 font-bold mt-2">On Track</p>}
    </div>
  );
};

export default PredictionCard;
