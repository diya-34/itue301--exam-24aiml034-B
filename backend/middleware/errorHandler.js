/**
 * 404 Not Found handler for unmatched routes.
 */
const notFoundHandler = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Global error handler middleware.
 * Normalizes Mongoose ValidationError, CastError, Duplicate Key (11000), and unexpected errors
 * without exposing stack traces in API responses.
 */
const errorHandler = (err, req, res, _next) => {
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; '),
    });
  }

  // Mongoose invalid ObjectId / type cast error
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: ${err.value}`,
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const duplicateFields = err.keyPattern ? Object.keys(err.keyPattern) : [];
    let message = 'Duplicate record conflict.';
    if (duplicateFields.includes('email')) {
      message = 'An account with this email already exists.';
    } else if (duplicateFields.includes('doctorId') && duplicateFields.includes('timeSlot')) {
      message = 'This time slot is already booked for the selected doctor and date.';
    } else if (duplicateFields.includes('appointmentNo')) {
      message = 'Appointment number conflict. Please retry.';
    }
    return res.status(409).json({
      success: false,
      message,
    });
  }

  // Malformed JSON body from express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request payload.',
    });
  }

  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  console.error('Unhandled error:', err.message);
  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
