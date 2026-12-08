// Listens for "parcel-booked" and sends a (fake) SMS notification.
const parcelEvents = require("../events/parcelEvents");

// Pretend to send an SMS. It just waits 2 seconds, like a slow SMS service would.
const sendFakeSms = (data) => {
  return new Promise((resolve) => {
    setTimeout(resolve, 2000);
  });
};

parcelEvents.on("parcel-booked", async (data) => {
  // try/catch so an error here is only logged and NEVER crashes the server
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} - parcel ${data.trackingId} to ${data.destinationCity}, customer ${data.customerEmail}`
    );

    await sendFakeSms(data);

    console.log(`[NOTIFY] done ${new Date().toISOString()} - SMS sent for parcel ${data.trackingId}`);
  } catch (error) {
    console.error(`[NOTIFY] failed ${new Date().toISOString()} - ${error.message}`);
  }
});
