/**
 * Global error handler registered last in the Express middleware pipeline.
 * Maps Mongoose ValidationError, CastError, and duplicate key (11000) errors
 * to clean JSON responses without exposing stack traces or raw DB errors.
 */
const errorHandler = (err, req, res, next) => {
  // Malformed JSON body from express.json()
  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload. Please check your request body syntax.'
    });
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; '),
      errors: messages
    });
  }

  // Mongoose invalid ObjectId (CastError)
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path}: "${err.value}" is not a valid identifier.`
    });
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const duplicateField = err.keyValue ? Object.keys(err.keyValue)[0] : 'field';
    return res.status(409).json({
      success: false,
      message: `A record with this ${duplicateField} already exists.`
    });
  }

  const statusCode = err.statusCode || err.status || 500;
  const message =
    statusCode === 500 ? 'Internal server error.' : err.message || 'Request failed.';

  return res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorHandler;
