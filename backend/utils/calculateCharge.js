/**
 * Calculates parcel shipping charge based on SwiftParcel pricing rules:
 * charge = 50 + (20 * weightKg); multiplied by 1.5 for express; rounded to nearest rupee.
 *
 * @param {number} weightKg
 * @param {string} serviceType - 'standard' or 'express'
 * @returns {number}
 */
const calculateCharge = (weightKg, serviceType = 'standard') => {
  const baseCharge = 50 + 20 * Number(weightKg);
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(finalCharge);
};

module.exports = calculateCharge;
