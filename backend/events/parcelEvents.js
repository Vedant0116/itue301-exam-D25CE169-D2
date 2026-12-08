// Custom event emitter for parcel events.
// Other files can listen for an event (on) or send an event (emit).
const EventEmitter = require("events");

class ParcelEvents extends EventEmitter {}

// Export ONE shared instance, so every file uses the same emitter
const parcelEvents = new ParcelEvents();

module.exports = parcelEvents;
