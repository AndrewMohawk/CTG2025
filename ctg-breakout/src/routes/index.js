const express = require('express');
const router = express.Router();
const { fetchData } = require('../services/apiService');

// Cache data for 5 minutes
let cachedData = null;
let lastFetchTime = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

/**
 * Get data with caching
 */
async function getDataWithCache() {
  const now = Date.now();
  if (!cachedData || !lastFetchTime || now - lastFetchTime > CACHE_DURATION) {
    console.log('Fetching fresh data from API...');
    cachedData = await fetchData();
    lastFetchTime = now;
  } else {
    console.log('Using cached data...');
  }
  return cachedData;
}

/**
 * Home page - shows tribe average scores
 */
router.get('/', async (req, res) => {
  try {
    const data = await getDataWithCache();
    res.render('index', { 
      title: 'Tribe Scoreboard', 
      tribeAverages: data.tribeAverages,
      tribePlayers: data.tribePlayers,
      activeTab: 'averages'
    });
  } catch (error) {
    console.error('Error in home route:', error);
    res.status(500).render('error', { 
      title: 'Error',
      message: 'Error fetching data', 
      error 
    });
  }
});

/**
 * Tribe detail page - shows players in a specific tribe
 */
router.get('/tribe/:tribeName', async (req, res) => {
  try {
    const tribeName = req.params.tribeName;
    const data = await getDataWithCache();
    
    // Get the specific tribe data
    const tribeData = data.tribePlayers[tribeName] || [];
    const tribeAverage = data.tribeAverages.find(t => t.tribe === tribeName) || {};
    
    res.render('tribe', {
      title: `${tribeName.charAt(0).toUpperCase() + tribeName.slice(1)} Tribe`,
      tribeData,
      tribeAverage,
      tribeAverages: data.tribeAverages,
      tribeName,
      activeTab: 'tribe'
    });
  } catch (error) {
    console.error('Error in tribe route:', error);
    res.status(500).render('error', { 
      title: 'Error',
      message: 'Error fetching tribe data', 
      error 
    });
  }
});

/**
 * API endpoint to get fresh data
 */
router.get('/api/refresh', async (req, res) => {
  try {
    // Force refresh of data
    lastFetchTime = null;
    const data = await getDataWithCache();
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error refreshing data:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
