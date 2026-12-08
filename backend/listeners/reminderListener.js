const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

/**
 * Registers the asynchronous SMS reminder listener once at server startup.
 * Errors inside the listener are caught so they never crash the Express server.
 */
const registerReminderListener = () => {
  if (isRegistered) return;
  isRegistered = true;

  appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
    try {
      const startTime = new Date().toISOString();
      const formattedDate = new Date(date).toISOString().split('T')[0];
      console.log(
        `[REMINDER] start | ${startTime} | Sending SMS reminder for ${appointmentNo} (${doctorName}, ${formattedDate} ${timeSlot})`
      );

      // Simulate asynchronous external SMS gateway call (2-second delay)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const doneTime = new Date().toISOString();
      console.log(
        `[REMINDER] done | ${doneTime} | SMS reminder delivered for ${appointmentNo}`
      );
    } catch (error) {
      console.error(`[REMINDER] error | Failed to process reminder for ${appointmentNo}:`, error.message);
    }
  });
};

module.exports = { registerReminderListener };
