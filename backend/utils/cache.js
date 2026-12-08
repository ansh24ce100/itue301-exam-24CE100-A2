const NodeCache = require('node-cache');

// 60-second TTL cache for frequently read data (e.g. hubs list)
const cache = new NodeCache({ stdTTL: 60 });

module.exports = cache;
