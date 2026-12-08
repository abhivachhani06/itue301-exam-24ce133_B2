const EventEmitter = require('events');

/**
 * Custom EventEmitter for parcel domain events.
 * Exported as a single shared instance across the application.
 */
class ParcelEventEmitter extends EventEmitter {}

const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;
