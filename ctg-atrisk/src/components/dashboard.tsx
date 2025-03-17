"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useGameData } from "@/hooks/use-game-data";
import { TribeTab } from "./tribe-tab";
import { StatusIndicator } from "./status-indicator";
import { JsonViewer } from "./json-viewer";

export function Dashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // Always use server proxy, no direct client option
  const { tribes, isLoading, error, lastUpdated, refresh, rawData } = useGameData(5000);

  // Get tribe from URL or default to "aqua"
  const tribeParam = searchParams.get("tribe");
  const [selectedTribe, setSelectedTribe] = useState<string | null>(tribeParam);
  
  // Get sorted tribes with Aqua first
  const sortedTribes = tribes.length > 0 
    ? [...tribes].sort((a, b) => {
        if (a.tribe === "aqua") return -1;
        if (b.tribe === "aqua") return 1;
        return a.tribe.localeCompare(b.tribe);
      })
    : [];
  
  // Initialize selected tribe when data is loaded
  useEffect(() => {
    if ((!selectedTribe || !tribes.some(t => t.tribe === selectedTribe)) && sortedTribes.length > 0) {
      const defaultTribe = tribeParam && tribes.some(t => t.tribe === tribeParam) 
        ? tribeParam 
        : "aqua";
      
      // If Aqua exists in tribes, use it as default
      const newTribe = tribes.some(t => t.tribe === "aqua") 
        ? "aqua" 
        : sortedTribes[0].tribe;
      
      setSelectedTribe(defaultTribe || newTribe);
    }
  }, [sortedTribes, selectedTribe, tribes, tribeParam]);
  
  // Update URL when tribe changes
  useEffect(() => {
    if (selectedTribe) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tribe", selectedTribe);
      router.replace(`?${params.toString()}`, { scroll: false });
    }
  }, [selectedTribe, router, searchParams]);

  // Get the currently selected tribe data
  const selectedTribeData = tribes.find(tribe => tribe.tribe === selectedTribe);

  const handleTribeSelect = (tribe: string) => {
    setSelectedTribe(tribe);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="p-4 bg-white dark:bg-gray-900 rounded-lg shadow-md">
        <header className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">CTG: At Risk Tracker</h1>
            <StatusIndicator isLoading={isLoading} lastUpdated={lastUpdated} />
          </div>
          
          <button 
            onClick={refresh}
            className="mt-3 sm:mt-0 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing...' : 'Refresh Now'}
          </button>
        </header>
        
        {error && (
          <div className="bg-red-100 dark:bg-red-900/30 p-4 rounded-lg text-red-800 dark:text-red-200 mb-4">
            <p>{error}</p>
            <button 
              onClick={refresh}
              className="mt-2 px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
              disabled={isLoading}
            >
              Try Again
            </button>
          </div>
        )}
        
        {/* Tribe Tabs */}
        <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
          <ul className="flex flex-wrap -mb-px">
            {sortedTribes.map(tribe => (
              <li key={tribe.tribe} className="mr-2">
                <button
                  onClick={() => handleTribeSelect(tribe.tribe)}
                  className={`inline-block p-4 rounded-t-lg ${
                    selectedTribe === tribe.tribe
                      ? "text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400"
                      : "hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300"
                  }`}
                >
                  {tribe.tribe.toUpperCase()}
                </button>
              </li>
            ))}
          </ul>
        </div>
        
        {/* Selected Tribe Content */}
        {selectedTribeData ? (
          <TribeTab 
            tribeData={selectedTribeData} 
            rawData={rawData}
          />
        ) : (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
            {tribes.length === 0 && !isLoading 
              ? "No tribe data available. Please try refreshing."
              : "Select a tribe or wait for data to load..."}
          </div>
        )}
      </div>
    </div>
  );
} 