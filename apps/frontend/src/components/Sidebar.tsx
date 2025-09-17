import React from "react";
import { Link, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHome, faCalendarAlt, faUsers, faThLarge, faClipboardList } from "@fortawesome/free-solid-svg-icons";

const menuItems = [
  {
    path: "/",
    label: "Home",
    icon: faHome,
  },
  {
    path: "/events",
    label: "Events",
    icon: faCalendarAlt,
  },
  {
    path: "/speakers",
    label: "Speakers",
    icon: faUsers,
  },
  {
    path: "/layouts",
    label: "Layouts",
    icon: faThLarge,
  },
  {
    path: "/registrations",
    label: "Registrations",
    icon: faClipboardList,
  },
];

const Sidebar: React.FC = () => {
  const location = useLocation();
  
  return (
    <aside className="bg-gray-800 text-white w-64 min-h-screen shadow-lg">
      <div className="p-4">
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                }`}
              >
                <FontAwesomeIcon icon={item.icon} className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
