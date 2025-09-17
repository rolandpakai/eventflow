import React from "react";
import RecentEvents from "../components/RecentEvents";

const HomePage: React.FC = () => {
  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome to EventFlow</h1>
        <p className="text-gray-600">Manage your events, speakers, and registrations all in one place.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        <RecentEvents />
      </div>
    </div>
  );
};

export default HomePage;
