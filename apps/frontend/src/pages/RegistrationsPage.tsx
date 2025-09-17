import React from "react";

const RegistrationsPage: React.FC = () => {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Registrations</h1>
      <p className="text-gray-600">Manage event registrations and attendees.</p>
      
      <div className="mt-8 bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Registration Management</h2>
        <p className="text-gray-500">Registration data will be displayed here...</p>
      </div>
    </div>
  );
};

export default RegistrationsPage;
