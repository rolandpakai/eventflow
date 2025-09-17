import React from "react";

interface CrownIconProps {
  className?: string;
}

const CrownIcon: React.FC<CrownIconProps> = ({ className }) => (
  <svg 
    className={className ?? "w-4 h-4 text-yellow-500"} 
    fill="currentColor" 
    viewBox="0 0 24 24" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path 
      d="M12 2L9 9l-6-2 2 8h14l2-8-6 2-3-7z M4 17h16v2H4v-2z"
    />
  </svg>
);

export default CrownIcon;
