const NodeCache = require('node-cache');

// Cache doctor list in memory for 60 seconds
const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });

const DOCTORS_CACHE_KEY = 'doctors:all';

module.exports = {
  cache,
  DOCTORS_CACHE_KEY,
};
