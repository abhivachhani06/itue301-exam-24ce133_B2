/**
 * Generates a unique parcel tracking ID in the format:
 * SP + timestamp + 4 random digits (e.g. SP17336451234564821)
 *
 * @returns {string}
 */
const generateTrackingId = () => {
  const timestamp = Date.now();
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${timestamp}${randomDigits}`;
};

module.exports = generateTrackingId;
