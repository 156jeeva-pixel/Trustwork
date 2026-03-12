const errorHandler = (err, req, res, next) => {
  let message = err.message || 'Server Error';
  if (err.name === 'CastError') message = 'Resource not found';
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    message = `${field} already exists`;
  }
  if (err.name === 'ValidationError') message = Object.values(err.errors).map(e => e.message).join('. ');
  res.status(err.statusCode || 500).json({ success: false, message });
};
module.exports = errorHandler;
