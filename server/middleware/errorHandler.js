exports.notFound = (req, res) => res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
exports.errorHandler = (err, _req, res, _next) => {
  let status = err.status || 500;
  let message = err.message || 'Server error';
  if (err.code === 11000) { status = 409; message = 'Duplicate value – that record already exists'; }
  if (err.name === 'CastError') { status = 400; message = 'Invalid ID'; }
  if (status === 500 && process.env.NODE_ENV === 'production') message = 'Server error';
  if (status === 500) console.error(err);
  res.status(status).json({ message });
};
