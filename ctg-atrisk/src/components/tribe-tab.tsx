"use client";

import { TribeData } from "@/types";
import { PlayerCard } from "./player-card";
import { isPlayerProtected, shouldPlayerBeAtRisk, SHOULD_BE_AT_RISK_BY_TRIBE } from "@/utils/api";
import { JsonViewer } from "./json-viewer";
import { ChoppingBlockPlayer } from "@/types";

interface TribeTabProps {
  tribeData: TribeData;
  rawData?: any;
}

// Define an extended player type for "should be at risk" players
interface ExtendedPlayer extends ChoppingBlockPlayer {
  shouldBeAtRisk?: boolean;
  missing?: boolean;
}

export function TribeTab({ tribeData, rawData }: TribeTabProps) {
  // Split players into categories
  const atRiskPlayers = tribeData.choppingBlock.filter(player => player.atRisk);
  const safePlayers = tribeData.choppingBlock.filter(player => !player.atRisk);
  
  // Identify protected players using tribe-specific function
  const protectedPlayers = tribeData.choppingBlock.filter(player => {
    const tokenId = player.tokenId || player.address.split(':')[1];
    const tribe = player.tribe || tribeData.tribe;
    return isPlayerProtected(tokenId, tribe);
  });
  
  // Create a map of all players for quick lookup
  const playerMap = new Map<string, ChoppingBlockPlayer>();
  tribeData.choppingBlock.forEach(player => {
    const tokenId = player.tokenId || player.address.split(':')[1];
    playerMap.set(tokenId, player);
  });
  
  // Get all progress data from raw data to find players in other tribes
  const allProgress = rawData?.[0]?.result?.data?.json?.progress || [];
  const allTribesPlayerMap = new Map<string, ChoppingBlockPlayer>();
  
  // Get all players data from the API
  const allPlayers = rawData?.[1]?.result?.data?.json || [];
  
  // Create a map of detailed player info for quick lookup
  const allPlayersMap = new Map<string, any>();
  allPlayers.forEach((player: any) => {
    allPlayersMap.set(player.tokenId, player);
  });
  
  // Populate the map with players from all tribes
  allProgress.forEach((tribe: TribeData) => {
    tribe.choppingBlock.forEach((player: ChoppingBlockPlayer) => {
      const tokenId = player.tokenId || player.address.split(':')[1];
      allTribesPlayerMap.set(tokenId, player);
    });
  });
  
  // Get the list of players that should be at risk for this tribe
  const shouldBeAtRiskList = SHOULD_BE_AT_RISK_BY_TRIBE[tribeData.tribe as keyof typeof SHOULD_BE_AT_RISK_BY_TRIBE] || [];
  
  // Find players who have moved to resurrection
  const isResurrectionTab = tribeData.tribe === "resurrection";
  
  // Create an array of players who should be at risk, with their status
  const shouldBeAtRiskPlayers: ExtendedPlayer[] = shouldBeAtRiskList
    .map(tokenId => {
      // First check if player exists in the current tribe data
      let player = playerMap.get(tokenId);
      
      // If not in current tribe, check if they exist in any other tribe
      if (!player && allTribesPlayerMap.size > 0) {
        player = allTribesPlayerMap.get(tokenId);
      }
      
      if (player) {
        // Get the full player details from the API data
        const playerDetails = allPlayersMap.get(tokenId);
        const currentTribe = playerDetails?.tribe || player.tribe || tribeData.tribe;
        
        // Player exists, return with their current data
        return {
          ...player,
          shouldBeAtRisk: true,
          tribe: currentTribe,
          // If player is in resurrection but originally from this tribe
          originalTribe: currentTribe === "resurrection" ? tribeData.tribe : undefined
        };
      } else {
        // Create a placeholder for truly missing players
        return {
          address: `0x:${tokenId}`,
          tokenId: tokenId,
          userName: `Player #${tokenId}`,
          tribe: tribeData.tribe,
          atRisk: false,
          votes: 0,
          shouldBeAtRisk: true,
          missing: true
        };
      }
    })
    .filter(player => {
      // Filter out protected players
      const tokenId = player.tokenId || player.address.split(':')[1];
      return !isPlayerProtected(tokenId, tribeData.tribe);
    });
  
  // Special case for resurrection tab - show all players that were moved from other tribes
  const movedFromOtherTribes = isResurrectionTab 
    ? tribeData.choppingBlock.filter(player => player.originalTribe !== undefined)
    : [];
    
  // Find eliminated players
  const eliminatedPlayers = tribeData.choppingBlock.filter(player => player.eliminated === true);
  
  // Regular (non-protected) players at risk or safe, excluding those who should be at risk
  const regularAtRiskPlayers = atRiskPlayers.filter(player => {
    const tokenId = player.tokenId || player.address.split(':')[1];
    const tribe = player.tribe || tribeData.tribe;
    return !isPlayerProtected(tokenId, tribe) && !shouldBeAtRiskList.includes(tokenId) && !player.eliminated;
  });
  
  const regularSafePlayers = safePlayers.filter(player => {
    const tokenId = player.tokenId || player.address.split(':')[1];
    const tribe = player.tribe || tribeData.tribe;
    return !isPlayerProtected(tokenId, tribe) && !shouldBeAtRiskList.includes(tokenId) && !player.eliminated;
  });

  return (
    <div className="p-4">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold">{tribeData.tribe.toUpperCase()} TRIBE</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {tribeData.tallied} out of {tribeData.total} votes tallied
          </p>
        </div>
        
        {/* Raw data viewer button */}
        {rawData && (
          <div>
            <JsonViewer 
              data={{ 
                tribe: tribeData,
                rawData: rawData 
              }}
              title={`${tribeData.tribe.toUpperCase()} Raw Data`}
            />
          </div>
        )}
      </div>
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Left side: Regular players */}
        <div className="flex-1">
          {regularAtRiskPlayers.length > 0 && (
            <div className="mb-6">
              <h3 className="text-md font-semibold mb-3 text-red-600 dark:text-red-400">
                At Risk ({regularAtRiskPlayers.length})
              </h3>
              <div>
                {regularAtRiskPlayers.map((player, index) => (
                  <PlayerCard 
                    key={player.address} 
                    player={player} 
                    index={index} 
                  />
                ))}
              </div>
            </div>
          )}
          
          {regularSafePlayers.length > 0 && (
            <div className="mb-6">
              <h3 className="text-md font-semibold mb-3 text-green-600 dark:text-green-400">
                Safe ({regularSafePlayers.length})
              </h3>
              <div>
                {regularSafePlayers.map((player, index) => (
                  <PlayerCard 
                    key={player.address} 
                    player={player} 
                    index={index} 
                  />
                ))}
              </div>
            </div>
          )}
          
          {/* Eliminated Players */}
          {eliminatedPlayers.length > 0 && (
            <div>
              <h3 className="text-md font-semibold mb-3 text-gray-600 dark:text-gray-400">
                Eliminated ({eliminatedPlayers.length})
              </h3>
              <div>
                {eliminatedPlayers.map((player, index) => (
                  <PlayerCard 
                    key={player.address} 
                    player={player} 
                    index={index} 
                  />
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Right side: Special players */}
        <div className="flex-1 md:border-l md:border-gray-200 md:pl-6 mt-6 md:mt-0">
          {/* Should Be At Risk Players - Always show this section */}
          {!isResurrectionTab && (
            <div className="mb-8">
              <h3 className="text-md font-semibold mb-3 text-purple-600 dark:text-purple-400">
                Should Be At Risk ({shouldBeAtRiskPlayers.length})
              </h3>
              {shouldBeAtRiskPlayers.length > 0 ? (
                <div>
                  {shouldBeAtRiskPlayers.map((player, index) => (
                    <div 
                      key={player.address} 
                      className={player.missing ? "opacity-60" : ""}
                    >
                      <div className="relative">
                        {!player.atRisk && player.tribe !== "resurrection" && !player.missing && (
                          <div className="absolute top-1 right-1 z-10 bg-gray-200 dark:bg-gray-700 text-xs px-2 py-1 rounded-full">
                            Not currently at risk
                          </div>
                        )}
                        {player.tribe === "resurrection" && (
                          <div className="absolute top-1 right-1 z-10 bg-orange-200 dark:bg-orange-700 text-xs px-2 py-1 rounded-full">
                            Moved to Resurrection
                          </div>
                        )}
                        {player.missing && (
                          <div className="absolute top-1 right-1 z-10 bg-red-200 dark:bg-red-700 text-xs px-2 py-1 rounded-full">
                            Not in current data
                          </div>
                        )}
                        <PlayerCard 
                          player={player} 
                          index={index} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                    No players defined as "should be at risk" for this tribe.
                  </p>
                </div>
              )}
            </div>
          )}
          
          {/* Players moved from other tribes - Only in Resurrection tab */}
          {isResurrectionTab && movedFromOtherTribes.length > 0 && (
            <div className="mb-8">
              <h3 className="text-md font-semibold mb-3 text-orange-600 dark:text-orange-400">
                Moved from Other Tribes ({movedFromOtherTribes.length})
              </h3>
              <div>
                {movedFromOtherTribes.map((player, index) => (
                  <PlayerCard 
                    key={player.address} 
                    player={player} 
                    index={index} 
                  />
                ))}
              </div>
            </div>
          )}
        
          {/* Protected Players */}
          <h3 className="text-md font-semibold mb-3 text-blue-600 dark:text-blue-400">
            Protected Players ({protectedPlayers.length})
          </h3>
          {protectedPlayers.length > 0 ? (
            <div>
              {protectedPlayers.map((player, index) => (
                <PlayerCard 
                  key={player.address} 
                  player={player} 
                  index={index} 
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 italic">No protected players in this tribe</p>
          )}
        </div>
      </div>
    </div>
  );
} 