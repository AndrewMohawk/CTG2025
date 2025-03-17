"use client";

import { useState, useEffect } from "react";

interface StatusIndicatorProps {
  isLoading: boolean;
  lastUpdated: Date | null;
}

export function StatusIndicator({ isLoading, lastUpdated }: StatusIndicatorProps) {
  // Use client-side state for time calculations to avoid hydration mismatch
  const [timeText, setTimeText] = useState<string>("");
  
  // Calculate time since last update
  useEffect(() => {
    // Function to update the time text
    const updateTimeText = () => {
      if (!lastUpdated) {
        setTimeText("");
        return;
      }
      
      const now = new Date();
      const diffMs = now.getTime() - lastUpdated.getTime();
      const diffSeconds = Math.floor(diffMs / 1000);
      
      if (diffSeconds < 60) {
        setTimeText(`${diffSeconds} seconds ago`);
      } else {
        const diffMinutes = Math.floor(diffSeconds / 60);
        setTimeText(`${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`);
      }
    };
    
    // Update initially
    updateTimeText();
    
    // Update every second
    const intervalId = setInterval(updateTimeText, 1000);
    
    // Clean up
    return () => clearInterval(intervalId);
  }, [lastUpdated]);

  return (
    <div className="flex items-center gap-2">
      <div 
        className={`w-3 h-3 rounded-full ${
          isLoading 
            ? "bg-yellow-400 animate-pulse" 
            : lastUpdated
              ? "bg-green-500"
              : "bg-red-500"
        }`}
      />
      <span className="text-sm text-gray-600 dark:text-gray-400">
        {isLoading 
          ? "Refreshing data..." 
          : lastUpdated 
            ? `Last updated: ${lastUpdated.toLocaleTimeString()}${timeText ? ` (${timeText})` : ""}`
            : "No data loaded yet"}
      </span>
    </div>
  );
} 