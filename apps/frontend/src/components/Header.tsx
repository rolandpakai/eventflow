import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faSignInAlt } from "@fortawesome/free-solid-svg-icons";

const Header: React.FC = () => {
  return (
    <header className="bg-blue-600 text-white shadow-lg">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-2 flex-shrink-0">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-blue-600 font-bold text-lg">E</span>
            </div>
            <h1 className="text-xl font-bold">EventFlow</h1>
          </div>
          <div className="flex items-center ml-auto">
            <nav className="hidden md:flex items-center space-x-6">
              <button className="bg-blue-500 hover:bg-blue-400 px-4 py-2 rounded-md transition-colors flex items-center space-x-2">
                <FontAwesomeIcon icon={faSignInAlt} className="w-4 h-4" />
                <span>Login</span>
              </button>
            </nav>
            <button className="md:hidden p-2">
              <FontAwesomeIcon icon={faBars} className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
