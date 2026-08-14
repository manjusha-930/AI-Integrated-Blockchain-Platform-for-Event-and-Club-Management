import React from "react";
import { Navigate } from "react-router-dom";
import CoordinatorDashboard from "./CoordinatorDashboard";
import SponsorDashboard from "./SponsorDashboard";
import CouncilDashboard from "./CouncilDashboard";

const Dashboard = () => {
  const role = localStorage.getItem("role");
  console.log("ROLE FROM LOCALSTORAGE:", role);

  if (!role) return <Navigate to="/login" />;

  switch (role) {
    case "coordinator":
      return <CoordinatorDashboard />;
    case "sponsor":
      return <SponsorDashboard />;
    case "council":
      return <CouncilDashboard />;
    default:
      return <Navigate to="/login" />;
  }
};

export default Dashboard;
