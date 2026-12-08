// Logic for listing and updating hubs.
const Hub = require("../models/Hub");

// GET /api/v1/hubs - list all hubs (sorted by name)
const getHubs = async (req, res, next) => {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
    res.json({ count: hubs.length, hubs });
  } catch (error) {
    next(error); // send the error to errorHandler
  }
};

// PATCH /api/v1/hubs/:id (admin only) - update a hub
const updateHub = async (req, res, next) => {
  try {
    const { name, address, isOperational } = req.body || {};

    // Only copy the fields a hub is allowed to change
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (address !== undefined) updates.address = address;
    if (isOperational !== undefined) {
      if (typeof isOperational !== "boolean") {
        return res.status(400).json({ message: "isOperational must be true or false" });
      }
      updates.isOperational = isOperational;
    }

    if (Object.keys(updates).length === 0) {
      return res
        .status(400)
        .json({ message: "Send at least one of: name, address, isOperational" });
    }

    // returnDocument "after" -> send back the updated hub; runValidators -> apply the model rules again
    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({ message: "Hub not found" });
    }

    res.json({ message: "Hub updated successfully", hub });
  } catch (error) {
    next(error); // invalid id, duplicate name, etc. are handled in errorHandler
  }
};

module.exports = { getHubs, updateHub };
