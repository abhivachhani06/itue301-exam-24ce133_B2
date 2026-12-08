const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

// In-memory cache with 60-second TTL for hub listings
const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

/**
 * GET /api/v1/hubs
 * Public route: returns all hubs, cached in memory for 60 seconds.
 * Sets X-Cache header to HIT or MISS.
 */
const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);

    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedHubs.length,
        hubs: cachedHubs
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      count: hubs.length,
      hubs
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/hubs/:id
 * Agent-only route: toggles isOperational for a hub and invalidates hubs:all cache.
 */
const toggleHubOperational = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.'
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    // Invalidate cached hub list so the next GET fetches fresh data from MongoDB
    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: `Hub "${hub.name}" is now ${hub.isOperational ? 'operational' : 'non-operational'}.`,
      hub
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getHubs,
  toggleHubOperational
};
