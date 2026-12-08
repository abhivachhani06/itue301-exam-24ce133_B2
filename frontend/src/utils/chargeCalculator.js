/**
 * Calculates estimated shipping charge during render from form state.
 * Formula: 50 + (20 * weightKg); multiplied by 1.5 for express; rounded to nearest rupee.
 *
 * @param {string|number} weightKg
 * @param {string} serviceType - 'standard' | 'express'
 * @returns {number}
 */
export function calculateEstimatedCharge(weightKg, serviceType) {
  const weight = Number(weightKg);
  if (!Number.isFinite(weight) || weight <= 0) {
    return 0;
  }

  const base = 50 + 20 * weight;
  const total = serviceType === 'express' ? base * 1.5 : base;
  return Math.round(total);
}
