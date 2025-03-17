"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { TribeData } from "@/types";
import { fetchGameData } from "@/utils/api";

interface GameDataState {
  tribes: TribeData[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  retryCount: number;
  rawData: any | null;
}

export function useGameData(refreshInterval = 5000) {
  const [state, setState] = useState<GameDataState>({
    tribes: [],
    isLoading: true,
    error: null,
    lastUpdated: null,
    retryCount: 0,
    rawData: null,
  });
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const updateData = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      
      const data = await fetchGameData();
      
      setState(prev => ({
        ...prev,
        tribes: data.progress,
        isLoading: false,
        error: null,
        lastUpdated: new Date(),
        retryCount: 0,
        rawData: data.rawData
      }));
    } catch (err) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: `Failed to fetch data. Retry attempt ${prev.retryCount + 1}.`,
        retryCount: prev.retryCount + 1,
      }));
      console.error('Error fetching game data:', err);
    }
  }, []);
  
  // Setup polling
  useEffect(() => {
    // Initial fetch
    updateData();
    
    // Start polling
    intervalRef.current = setInterval(updateData, refreshInterval);
    
    // Clean up on unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [updateData, refreshInterval]);
  
  // Method to manually refresh data
  const refresh = () => {
    // Reset the interval to prevent overlap with auto-refresh
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    // Immediately fetch data
    updateData();
    
    // Restart the interval
    intervalRef.current = setInterval(updateData, refreshInterval);
  };
  
  return {
    ...state,
    refresh,
  };
} 