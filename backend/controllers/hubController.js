// Logic for listing and updating hubs.
const Hub = require("../models/Hub");
const { cache, HUBS_CACHE_KEY } = require("../utils/cache");

// GET /api/v1/hubs - list all hubs (sorted by name).
// The list is cached for 60 seconds so we don't ask MongoDB every time.
const getHubs = async (req, res, next) => {
  try {
    // 1. Is the list already in the cache?
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set("X-Cache", "HIT"); // data came from the cache
      return res.json({ count: cachedHubs.length, hubs: cachedHubs });
    }

    // 2. Not in the cache -> read from MongoDB and save it in the cache
    // .lean() gives plain objects, which are easy to store in the cache
    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs);

    res.set("X-Cache", "MISS"); // data came from MongoDB
    res.json({ count: hubs.length, hubs });
  } catch (error) {
    next(error); // send the error to errorHandler
  }
};

// PATCH /api/v1/hubs/:id (agent only) - update a hub
const updateHub = async (req, res, next) => {
  try {
    const { name, city, pincode, isOperational } = req.body || {};

    // Only copy the fields a hub is allowed to change
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (city !== undefined) updates.city = city;
    if (pincode !== undefined) updates.pincode = pincode;
    if (isOperational !== undefined) {
      if (typeof isOperational !== "boolean") {
        return res.status(400).json({ message: "isOperational must be true or false" });
      }
      updates.isOperational = isOperational;
    }

    if (Object.keys(updates).length === 0) {
      return res
        .status(400)
        .json({ message: "Send at least one of: name, city, pincode, isOperational" });
    }

    // returnDocument "after" -> send back the updated hub; runValidators -> apply the model rules again
    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({ message: "Hub not found" });
    }

    // The hub list changed, so delete the old cached list.
    // The next GET /api/v1/hubs will be a MISS and read fresh data from MongoDB.
    cache.del(HUBS_CACHE_KEY);

    res.json({ message: "Hub updated successfully", hub });
  } catch (error) {
    next(error); // invalid id, duplicate name, etc. are handled in errorHandler
  }
};

module.exports = { getHubs, updateHub };
