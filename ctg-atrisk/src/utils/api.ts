import { ApiResponse, ChoppingBlockPlayer, Player, PlayersResponse, TribeData } from "@/types";

// API URL - Only use the server proxy
const API_URL = "/api/game-data";

// Players that should be at risk, organized by tribe
export const SHOULD_BE_AT_RISK_BY_TRIBE = {
  aqua: ["320","90","53","563","138","34","242","511","153","127","353","161","47"],
  // Add other tribes as needed
};

// Players that should be protected, organized by tribe
export const PROTECTED_PLAYERS_BY_TRIBE = {
  aqua: ["177","72","324","203","8","437","350","23","43","360","302","165","318","57","26","54","22"],
  // Add other tribes as needed
};

// Function to make profile image URLs more reliable
function getReliableImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  
  // Remove the _normal suffix to get a larger image that might be more reliable
  return url.replace('_normal', '');
}

// Function to check if a player should be at risk based on their tribe
export function shouldPlayerBeAtRisk(tokenId: string, tribe: string): boolean {
  const tribeList = SHOULD_BE_AT_RISK_BY_TRIBE[tribe as keyof typeof SHOULD_BE_AT_RISK_BY_TRIBE];
  return tribeList ? tribeList.includes(tokenId) : false;
}

// Function to check if a player is protected based on their tribe
export function isPlayerProtected(tokenId: string, tribe: string): boolean {
  const tribeList = PROTECTED_PLAYERS_BY_TRIBE[tribe as keyof typeof PROTECTED_PLAYERS_BY_TRIBE];
  return tribeList ? tribeList.includes(tokenId) : false;
}

// Function to check if player is in any should-be-at-risk list
export function isPlayerInAnyAtRiskList(tokenId: string): string | null {
  for (const [tribe, tokenIds] of Object.entries(SHOULD_BE_AT_RISK_BY_TRIBE)) {
    if (tokenIds.includes(tokenId)) {
      return tribe;
    }
  }
  return null;
}

// Function to fetch data from the API
export async function fetchGameData() {
  try {
    const response = await fetch(API_URL, {
      // Disable cache to get fresh data
      cache: 'no-store'
    });
    
    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }
    
    const data = await response.json();
    
    // Extract progress and player data
    const progressData = data[0] as ApiResponse;
    const playersData = data[1] as PlayersResponse;
    
    // Process and merge the data
    const progress = progressData.result.data.json.progress;
    const players = playersData.result.data.json;
    
    // Create a map of players by tokenId for quick lookup
    const playerMap = new Map<string, Player>();
    players.forEach(player => {
      playerMap.set(player.tokenId, player);
    });
    
    // Enhance the chopping block data with player details
    const enhancedProgress = progress.map((tribeData: TribeData) => {
      const enhancedChoppingBlock = tribeData.choppingBlock.map((player: ChoppingBlockPlayer) => {
        // Extract the token ID from the address (format: 0x....:123)
        const tokenId = player.address.split(':')[1];
        const playerDetails = playerMap.get(tokenId);
        const tribe = playerDetails?.tribe || tribeData.tribe;
        
        // Check if this player is in resurrection but should be at risk in their original tribe
        let originalTribe: string | undefined = undefined;
        
        if (tribe === "resurrection") {
          // Check all "should be at risk" lists to find this player's original tribe
          const foundTribe = isPlayerInAnyAtRiskList(tokenId);
          if (foundTribe) {
            originalTribe = foundTribe;
          }
        }
        
        return {
          ...player,
          tokenId,
          userName: playerDetails?.userName || `Player #${tokenId}`,
          profileImageUrl: getReliableImageUrl(playerDetails?.profileImageUrl),
          tribe,
          eliminated: playerDetails?.eliminated || false,
          originalTribe
        };
      });
      
      return {
        ...tribeData,
        choppingBlock: enhancedChoppingBlock
      };
    });
    
    return {
      progress: enhancedProgress,
      players,
      rawData: data // Include raw data for the JSON viewer
    };
  } catch (error) {
    console.error("Error fetching game data:", error);
    throw error;
  }
} 
