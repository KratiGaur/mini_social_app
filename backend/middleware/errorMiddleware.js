const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';

  if (err.name === 'CastError') {
    res.status(404);
    message = 'Resource not found';
  } else if (err.name === 'ValidationError') {
    res.status(400);
    message = Object.values(err.errors).map((item) => item.message).join(', ');
  } else if (err.code === 11000) {
    res.status(409);
    message = 'Duplicate field value';
  } else {
    res.status(statusCode);
  }

  const payload = { message };

  if (process.env.NODE_ENV !== 'production') {
    payload.stack = err.stack;
  }

  res.json(payload);
};

module.exports = {
  notFound,
  errorHandler,
};
