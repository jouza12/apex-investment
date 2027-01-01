import React from "react";

export function ApexLogo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Apex Investment Logo"
    >
      <defs>
        <linearGradient
          id="apexGrad1"
          x1="20"
          y1="4"
          x2="20"
          y2="36"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
        <linearGradient
          id="apexGrad2"
          x1="8"
          y1="26"
          x2="32"
          y2="26"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      {/* Floating outer prism */}
      <path
        d="M20 4L33 25L20 31L7 25L20 4Z"
        fill="url(#apexGrad2)"
        stroke="url(#apexGrad1)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Center ridge */}
      <path
        d="M20 4V31"
        stroke="url(#apexGrad1)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Antigravity levitation base rings */}
      <path
        d="M11 31.5L20 36L29 31.5"
        stroke="#10B981"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeOpacity="0.85"
      />
      <circle cx="20" cy="18" r="2.2" fill="#10B981" />
    </svg>
  );
}
