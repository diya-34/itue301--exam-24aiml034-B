const EventEmitter = require('events');

/**
 * Custom EventEmitter subclass for MediSlot appointment domain events.
 */
class AppointmentEvents extends EventEmitter {}

// Export a single shared instance across the backend process
module.exports = new AppointmentEvents();
