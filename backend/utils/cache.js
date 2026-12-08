// One shared in-memory cache for the whole server (uses the node-cache package).
// stdTTL: 60 -> every saved value is deleted automatically after exactly 60 seconds.
const NodeCache = require("node-cache");

const cache = new NodeCache({ stdTTL: 60 });

// The key we use to save the list of hubs
const HUBS_CACHE_KEY = "hubs";

module.exports = { cache, HUBS_CACHE_KEY };
