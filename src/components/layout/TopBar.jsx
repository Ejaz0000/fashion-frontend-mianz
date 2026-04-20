"use client";

import React, { useState } from "react";
import Link from "next/link";
import Cookies from "js-cookie";
import { X } from "lucide-react";

/**
 * TopBar Component
 *
 * Upper navigation bar containing:
 * - Welcome text
 * - Quick links (warranty, dealers, account)
 * - Support information (phone and email)
 *
 * Responsive: Hidden on mobile, shown on desktop
 */

const TopBar = ({ topbarData, onClose }) => {
  return (
    <div className="flex items-center px-4 md:px-6 lg:px-12 py-2 bg-white">
      
      <div className="text-center flex items-center justify-center flex-1">
        <Link
          href={topbarData?.url || "#"}
          className="text-xs  text-gray-800 font-semibold transition-colors flex items-center gap-2 truncate max-w-[75dvw]"
        >
          
            {topbarData?.message || "Welcome to Mianz Fashion!"}
        
        </Link>
      </div>
      <button onClick={onClose}>
        <X size={16} className="text-gray-500 hover:text-gray-800 transition-colors" />
      </button>
    </div>
  );
};

export default TopBar;
