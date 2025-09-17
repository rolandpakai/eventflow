import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCrown } from "@fortawesome/free-solid-svg-icons";
import { formatDate, formatCurrency } from "../utils/utils";
import { IEvent } from "shared";

interface EventCardProps {
  event: IEvent;
}

const EventCard: React.FC<EventCardProps> = ({
  event,
}) => {
  const { title, date, location, registration, isVIP } = event;

  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200 cursor-pointer">
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <p className="font-medium text-gray-900">{title}</p>
          {isVIP && (
            <FontAwesomeIcon icon={faCrown} className="w-5 h-5 text-yellow-500" />
          )}
        </div>
        <p className="text-sm text-gray-500">{formatDate(date)} • {location.city}</p>
      </div>
      <div className="flex flex-col items-end ml-4">
        <p className="font-semibold text-gray-900">{formatCurrency(registration.fee)}</p>
        {registration.earlyBirdDiscount > 0 && (
          <p className="text-xs text-green-600">
            -{registration.earlyBirdDiscount}% EB
          </p>
        )}
      </div>
    </div>
  );
};

export default EventCard;