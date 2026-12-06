import React from 'react';

export default function VoltGridLogo({ className = 'w-9 h-9' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect width="36" height="36" rx="9" fill="#0F172A" />
      <rect x="0.75" y="0.75" width="34.5" height="34.5" rx="8.25" stroke="#334155" strokeWidth="1.5" />
      <path
        d="M8 12.5H12.5M23.5 12.5H28M8 23.5H12.5M23.5 23.5H28"
        stroke="#38BDF8"
        strokeOpacity="0.45"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M19.8 7.5L12.5 19H18L16.2 28.5L23.5 17H18L19.8 7.5Z"
        fill="#3B82F6"
        stroke="#F8FAFC"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
