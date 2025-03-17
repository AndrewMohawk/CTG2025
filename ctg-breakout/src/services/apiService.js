const axios = require('axios');

// Set your base URL and API URL here
const BASE_URL = 'https://www.cryptothegame.com';
const API_URL = '/api/trpc/event.getProgress,player.getAll?batch=1&input=%7B%220%22%3A%7B%22json%22%3A%7B%22eventId%22%3A%22points%3A2fea66d9-8590-4a0d-bf92-ddccb2674dc9%22%7D%7D%2C%221%22%3A%7B%22json%22%3Anull%2C%22meta%22%3A%7B%22values%22%3A%5B%22undefined%22%5D%7D%7D%7D';

/**
 * Fetch data from the API
 * @returns {Promise<Object>} The processed data
 */
async function fetchData() {
  try {
    // Fetch data from real API
    const response = await axios.get(`${BASE_URL}${API_URL}`);
    console.log('Successfully fetched data from API');
    return processData(response.data);
  } catch (error) {
    console.error('Error fetching data:', error);
    throw error;
  }
}

/**
 * Process the raw API response
 * @param {Object} data The raw API response
 * @returns {Object} Processed data with tribe averages and player information
 */
function processData(data) {
  // First result contains the leaderboard data
  const leaderboardData = data[0]?.result?.data?.json?.leaderboard || [];
  // Second result contains detailed player data
  const playerData = data[1]?.result?.data?.json || [];

  // Create a map of playerAddress to player data for efficient lookup
  const playerMap = new Map();
  
  // First, process all player data to get complete list of players with tribes
  playerData.forEach(player => {
    if (player.tribe) {
      playerMap.set(player.address, {
        playerAddress: player.address,
        tribe: player.tribe,
        tribeType: player.tribeType || 'DEFAULT',
        highScore: 0, // Default to zero score
        highScoreAchievedAt: null,
        userName: player.userName || player.address,
        profileImageUrl: player.profileImageUrl,
        immunities: player.immunities || 0,
        eliminated: player.eliminated || false,
        disqualified: player.disqualified || false
      });
    }
  });
  
  // Now add/update with leaderboard data (players with scores)
  leaderboardData.forEach(player => {
    // Only process players with scores > 0
    if (player.highScore > 0) {
      if (playerMap.has(player.playerAddress)) {
        // Update existing player
        const existingPlayer = playerMap.get(player.playerAddress);
        playerMap.set(player.playerAddress, {
          ...existingPlayer,
          highScore: player.highScore,
          highScoreAchievedAt: player.highScoreAchievedAt
        });
      } else {
        // Add new player from leaderboard
        playerMap.set(player.playerAddress, {
          ...player,
          highScore: player.highScore || 0,
          highScoreAchievedAt: player.highScoreAchievedAt,
          userName: player.playerAddress // Will be updated with details later
        });
      }
    }
  });
  
  // Add any missing details from playerData
  playerData.forEach(player => {
    const address = player.address;
    if (playerMap.has(address)) {
      // Add details to existing player
      const existingPlayer = playerMap.get(address);
      playerMap.set(address, {
        ...existingPlayer,
        userName: player.userName || existingPlayer.playerAddress,
        profileImageUrl: player.profileImageUrl,
        immunities: player.immunities || 0,
        eliminated: player.eliminated || false,
        disqualified: player.disqualified || false
      });
    }
  });
  
  // Convert map back to array
  const playersWithDetails = Array.from(playerMap.values());

  // Calculate tribe averages
  const tribeScores = {};
  const tribeActiveScores = {}; // Scores excluding zero-score players
  const tribePlayers = {};
  const tribeZeroScores = {}; // Track zero score players by tribe
  const tribeActivePlayers = {}; // Track active players count
  const tribeMaxScorePlayers = {}; // Track players with max score (250) by tribe

  // Group players by tribe
  playersWithDetails.forEach(player => {
    const tribe = player.tribe;
    if (!tribe) return; // Skip players without tribe
    
    // Skip eliminated players completely
    if (player.eliminated) return;
    
    if (!tribeScores[tribe]) {
      tribeScores[tribe] = 0;
      tribeActiveScores[tribe] = 0;
      tribePlayers[tribe] = [];
      tribeZeroScores[tribe] = 0;
      tribeActivePlayers[tribe] = 0;
      tribeMaxScorePlayers[tribe] = 0;
    }
    
    // Add player score to total
    tribeScores[tribe] += player.highScore || 0;
    
    // Track zero score players and active players
    if (player.highScore === 0 || player.highScore === null) {
      tribeZeroScores[tribe]++;
    } else {
      tribeActiveScores[tribe] += player.highScore;
      tribeActivePlayers[tribe]++;
    }

    // Track players with max score (250)
    if (player.highScore === 250) {
      tribeMaxScorePlayers[tribe]++;
    }
    
    // Only add non-eliminated players to the tribe players array
    tribePlayers[tribe].push(player);
  });

  // Calculate averages
  const tribeAverages = Object.keys(tribeScores).map(tribe => {
    const players = tribePlayers[tribe];
    const totalPlayers = players.length;
    const totalScore = tribeScores[tribe];
    const zeroScorePlayers = tribeZeroScores[tribe];
    const activePlayers = tribeActivePlayers[tribe];
    const activeScore = tribeActiveScores[tribe];
    const maxScorePlayers = tribeMaxScorePlayers[tribe];
    
    const averageScore = totalPlayers > 0 ? Math.round(totalScore / totalPlayers) : 0;
    const activeAverageScore = activePlayers > 0 ? Math.round(activeScore / activePlayers) : 0;
    
    return {
      tribe,
      tribeType: players[0]?.tribeType || 'DEFAULT',
      totalPlayers,
      activePlayers,
      zeroScorePlayers,
      maxScorePlayers,
      totalScore,
      activeScore,
      averageScore,
      activeAverageScore
    };
  });

  // Sort tribe averages by average score (descending)
  tribeAverages.sort((a, b) => b.averageScore - a.averageScore);

  // Sort players by high score (descending) and filter out eliminated players
  Object.keys(tribePlayers).forEach(tribe => {
    // Filter out eliminated players
    tribePlayers[tribe] = tribePlayers[tribe].filter(player => !player.eliminated);
    
    // Sort by high score
    tribePlayers[tribe].sort((a, b) => b.highScore - a.highScore);
  });

  return {
    tribeAverages,
    tribePlayers
  };
}

module.exports = {
  fetchData
};
