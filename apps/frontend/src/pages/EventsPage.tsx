import React from "react";

const EventsPage: React.FC = () => {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Events</h1>
      <p className="text-gray-600">Manage all your events here.</p>
      
      <div className="mt-8 bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Event List</h2>
        <p className="text-gray-500">Events will be displayed here...</p>
      </div>
    </div>
  );
};

export default EventsPage;
