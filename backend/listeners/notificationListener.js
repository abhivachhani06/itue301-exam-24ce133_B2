const parcelEvents = require('../events/parcelEvents');

/**
 * Registers asynchronous notification listeners for parcel events.
 * Required once at server startup in server.js.
 */
parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
  try {
    const startTime = new Date().toISOString();
    console.log(
      `[NOTIFY] start [${startTime}] Sending SMS notification for parcel ${trackingId} to ${destinationCity} (${email || 'customer'})`
    );

    // Simulate non-blocking 2-second SMS gateway call
    setTimeout(() => {
      try {
        const doneTime = new Date().toISOString();
        console.log(
          `[NOTIFY] done  [${doneTime}] SMS notification delivered for parcel ${trackingId} (${destinationCity})`
        );
      } catch (innerError) {
        console.error('[NOTIFY] error during SMS completion:', innerError.message);
      }
    }, 2000);
  } catch (error) {
    // Never allow a listener error to crash the Express server
    console.error('[NOTIFY] error in parcel-booked listener:', error.message);
  }
});

parcelEvents.on('error', (error) => {
  console.error('[NOTIFY] EventEmitter error:', error.message);
});
