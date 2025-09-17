import React, { useState, useEffect } from "react";
import EventCard from "./EventCard";
import { getToday } from "../utils/utils";
import { getApiUrl } from "../config/api";
import { ApiResponse, EventsResponse, IEvent } from "shared";

const RecentEvents: React.FC = () => {
  const [events, setEvents] = useState<IEvent[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const response = await fetch(getApiUrl(`/api/v1/events?view=list&date-from=${getToday()}`));
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json() as ApiResponse<EventsResponse>;

        if (data.success && data.data && data.data.events) {
          setEvents(data.data.events);
        } else {
          setError(data.message || "Failed to fetch events");
        }
      } catch (error: unknown) {
        setError(error instanceof Error ? error.message : "An error occurred while fetching events");
      } finally {
        setLoading(false);
      }
    };

    void fetchEvents();
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Events</h2>
      
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading events...</span>
        </div>
      )}
      
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-600 text-sm">Error: {error}</p>
        </div>
      )}
      
      {!loading && !error && events.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No recent events found.</p>
        </div>
      )}
      
      {!loading && !error && events.length > 0 && (
        <div className="space-y-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentEvents;
