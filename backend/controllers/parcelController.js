const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const calculateCharge = require('../utils/calculateCharge');
const generateTrackingId = require('../utils/generateTrackingId');
const parcelEvents = require('../events/parcelEvents');

// Allowed sequential delivery flow
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

/**
 * Helper to look up a parcel by MongoDB _id or trackingId (when prefixed with SP).
 * Invalid ObjectIds still go through findById so Mongoose CastError is triggered.
 */
const findParcelByIdOrTracking = async (identifier) => {
  if (typeof identifier === 'string' && identifier.startsWith('SP')) {
    return Parcel.findOne({ trackingId: identifier });
  }
  return Parcel.findById(identifier);
};

/**
 * POST /api/v1/parcels
 * Customer-only route: validates origin hub, calculates charge server-side,
 * saves parcel, emits asynchronous 'parcel-booked' event, and returns 201.
 */
const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body || {};

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub is required.'
      });
    }

    const originHub = await Hub.findById(originHubId);
    if (!originHub) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub does not exist.'
      });
    }

    if (!originHub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Selected origin hub is currently not operational.'
      });
    }

    // Server is the authoritative source for charge calculation
    const charge = calculateCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: originHub._id,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked'
    });

    await parcel.populate('originHubId', 'name city');

    const customer = await Customer.findById(req.user.id).select('email').lean();

    // Emit event without awaiting so HTTP 201 returns immediately
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : ''
    });

    return res.status(201).json({
      success: true,
      message: 'Parcel booked successfully.',
      parcel
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/parcels/my
 * Customer-only route: returns parcels belonging to req.user.id sorted newest first.
 */
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      count: parcels.length,
      parcels
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Owner-only route: cancels a parcel only if owned by req.user.id and status is 'booked'.
 */
const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await findParcelByIdOrTracking(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.'
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels.'
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel because its current status is "${parcel.status}".`
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      message: 'Parcel cancelled successfully.',
      parcel
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/parcels/:id/status
 * Agent-only route: advances parcel status strictly forward one step at a time.
 */
const updateParcelStatus = async (req, res, next) => {
  try {
    const { status: nextStatus } = req.body || {};

    if (!nextStatus) {
      return res.status(400).json({
        success: false,
        message: 'Target status is required.'
      });
    }

    const parcel = await findParcelByIdOrTracking(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found.'
      });
    }

    if (parcel.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cancelled parcels cannot be moved through the delivery flow.'
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const newIndex = FLOW.indexOf(nextStatus);

    if (newIndex === -1 || newIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${parcel.status}" to "${nextStatus}". Allowed sequence: ${FLOW.join(' -> ')}.`
      });
    }

    parcel.status = nextStatus;
    await parcel.save();
    await parcel.populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      message: `Parcel status updated to "${parcel.status}".`,
      parcel
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
};
