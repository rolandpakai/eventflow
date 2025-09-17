import React from "react";

const SpeakersPage: React.FC = () => {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Speakers</h1>
      <p className="text-gray-600">Manage event speakers and their profiles.</p>
      
      <div className="mt-8 bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">Speaker Directory</h2>
        <p className="text-gray-500">Speaker profiles will be displayed here...</p>
      </div>
    </div>
  );
};

export default SpeakersPage;
