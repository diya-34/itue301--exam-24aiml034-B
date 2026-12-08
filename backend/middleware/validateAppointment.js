const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS, ALLOWED_VISIT_TYPES } = require('../models/Appointment');
const { normalizeToMidnightUTC, getTodayMidnightUTC } = require('../utils/dateUtils');

/**
 * Validates appointment booking input (doctorId, date, timeSlot, visitType)
 * before hitting the database.
 */
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body || {};

  if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid doctorId is required.',
    });
  }

  const normalizedDate = normalizeToMidnightUTC(date);
  if (!normalizedDate) {
    return res.status(400).json({
      success: false,
      message: 'A valid appointment date (YYYY-MM-DD) is required.',
    });
  }

  const todayUTC = getTodayMidnightUTC();
  if (normalizedDate < todayUTC) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  if (!ALLOWED_VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visitType. Allowed types: ${ALLOWED_VISIT_TYPES.join(', ')}.`,
    });
  }

  req.validatedAppointment = {
    doctorId,
    date: normalizedDate,
    timeSlot,
    visitType,
  };

  return next();
};

module.exports = validateAppointment;
