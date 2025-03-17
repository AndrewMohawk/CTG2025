"use client";

import { useState } from "react";
import Image from "next/image";
import { ChoppingBlockPlayer } from "@/types";
import { isPlayerProtected, shouldPlayerBeAtRisk, SHOULD_BE_AT_RISK_BY_TRIBE } from "@/utils/api";

interface PlayerCardProps {
  player: ChoppingBlockPlayer;
  index: number;
}

export function PlayerCard({ player, index }: PlayerCardProps) {
  const [imageError, setImageError] = useState(false);
  
  // Extract data from player
  const tokenId = player.tokenId || player.address.split(':')[1];
  const tribe = player.tribe || "unknown";
  const originalTribe = player.originalTribe;
  const isEliminated = player.eliminated === true;
  
  // Check if player was moved to resurrection from a monitored tribe
  const wasMovedToResurrection = tribe === "resurrection" && originalTribe !== undefined;
  
  // Use tribe-specific logic only if we have a valid tribe
  const isValidTribe = tribe !== "unknown" && tribe !== "resurrection";
  
  // Check if this tribe has defined 'should be at risk' players
  const hasDefined_ShouldBeAtRisk_Players = isValidTribe && tribe in SHOULD_BE_AT_RISK_BY_TRIBE;
  
  // Calculate status indicators only for valid tribes
  const isProtected = isValidTribe ? isPlayerProtected(tokenId, tribe) : false;
  
  // If this is a player that was moved to resurrection but should be at risk in original tribe
  // we need to check against the original tribe list
  const tribeToCheckAgainst = originalTribe || tribe;
  const shouldBeAtRisk = shouldPlayerBeAtRisk(tokenId, tribeToCheckAgainst);
  
  // Also check if this player should be at risk in their original tribe (if in resurrection)
  const shouldBeAtRiskInOriginalTribe = 
    originalTribe && SHOULD_BE_AT_RISK_BY_TRIBE[originalTribe as keyof typeof SHOULD_BE_AT_RISK_BY_TRIBE]?.includes(tokenId);
  
  // Determine warning status
  // Only show rogue vote if we have a defined list of players that should be at risk for this tribe
  const isRogueVote = isValidTribe && player.atRisk && !shouldBeAtRisk && hasDefined_ShouldBeAtRisk_Players;
  const isProtectedAtRisk = isValidTribe && isProtected && player.atRisk;
  const isExpectedVote = isValidTribe && player.atRisk && shouldBeAtRisk;
  
  // Status text
  let statusText = "";
  let statusClass = "";
  
  if (isEliminated) {
    statusText = "ELIMINATED";
    statusClass = "bg-black text-white";
  } else if (wasMovedToResurrection) {
    if (shouldBeAtRiskInOriginalTribe) {
      statusText = `VOTED OUT FROM ${originalTribe?.toUpperCase()}`;
      statusClass = "bg-purple-600 text-white";
    } else {
      statusText = `MOVED FROM ${originalTribe?.toUpperCase()}`;
      statusClass = "bg-orange-500 text-white";
    }
  } else if (player.atRisk) {
    if (isProtectedAtRisk) {
      statusText = "PROTECTED PLAYER AT RISK!";
      statusClass = "bg-red-600 text-white";
    } else if (isRogueVote) {
      statusText = "ROGUE VOTE!";
      statusClass = "bg-yellow-500 text-black";
    } else if (isExpectedVote) {
      statusText = "EXPECTED VOTE";
      statusClass = "bg-green-600 text-white";
    }
    // If none of the above conditions are met, the player is simply at risk without special status
  } else if (isValidTribe && shouldBeAtRisk && !player.atRisk) {
    statusText = "SHOULD BE AT RISK";
    statusClass = "bg-purple-600 text-white";
  }

  // Handle profile image
  const renderProfileImage = () => {
    // Create the base image or fallback
    let imageElement;
    
    // If there was an error loading the image or no profile image URL
    if (imageError || !player.profileImageUrl) {
      const initials = (player.userName || `#${tokenId}`).substring(0, 2);
      imageElement = (
        <div className="w-10 h-10 bg-gray-300 dark:bg-gray-700 rounded-full flex items-center justify-center text-sm">
          {initials}
        </div>
      );
    } else {
      // Try to load the profile image
      imageElement = (
        <Image 
          src={player.profileImageUrl} 
          alt={player.userName || `Player ${tokenId}`}
          width={40} 
          height={40}
          className={`rounded-full bg-gray-200 ${isEliminated ? 'opacity-60' : ''}`}
          onError={() => setImageError(true)}
          unoptimized // Skip Next.js image optimization
        />
      );
    }
    
    // Wrap with eliminated styling if needed
    if (isEliminated) {
      return (
        <div className="relative">
          {imageElement}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-full border-t-2 border-red-500 transform rotate-45"></div>
              <div className="w-full border-t-2 border-red-500 transform -rotate-45"></div>
            </div>
          </div>
        </div>
      );
    }
    
    return imageElement;
  };
  
  // Determine card background based on player status
  const getCardBackground = () => {
    if (isEliminated) {
      return "bg-gray-200 dark:bg-gray-800 border-l-4 border-black";
    } else if (player.atRisk) {
      return "bg-red-100 dark:bg-red-900/30 border-l-4 border-red-500";
    } else if (wasMovedToResurrection) {
      if (shouldBeAtRiskInOriginalTribe) {
        return "bg-purple-100 dark:bg-purple-900/30 border-l-4 border-purple-500";
      }
      return "bg-orange-100 dark:bg-orange-900/30 border-l-4 border-orange-500";
    } else if (shouldBeAtRisk) {
      return "bg-purple-100 dark:bg-purple-900/30 border-l-4 border-purple-500";
    } else {
      return "bg-gray-100 dark:bg-gray-800/50";
    }
  };

  return (
    <div 
      className={`relative rounded-lg p-4 mb-2 flex items-center gap-3 transition-all ${getCardBackground()}`}
    >
      <div className="absolute top-2 right-2 text-xs font-mono opacity-50">
        #{index + 1}
      </div>
      
      {statusText && (
        <div className={`absolute -top-3 left-2 px-2 py-1 ${statusClass} text-xs rounded-full font-bold z-10`}>
          {statusText}
        </div>
      )}
      
      <div className="flex-shrink-0">
        {renderProfileImage()}
      </div>
      
      <div className="flex-grow">
        <h3 className={`font-medium truncate ${isEliminated ? 'line-through text-gray-500' : wasMovedToResurrection ? 'text-orange-700 dark:text-orange-400' : ''}`}>
          {player.userName || `Player #${tokenId}`}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {tokenId} 
          {originalTribe ? ` • ${originalTribe} → ` : ' • '}
          {tribe}
          {!isEliminated && tribe !== "resurrection" && ` • ${player.atRisk ? "At Risk" : "Safe"}`}
          {isEliminated && " • Eliminated"}
          {tribe === "resurrection" && !isEliminated && " • Resurrection"}
        </p>
      </div>
    </div>
  );
} 