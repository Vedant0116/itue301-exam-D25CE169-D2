// 404 and central error handling. These must be added LAST in server.js.

// notFound: runs when no route matched the URL
const notFound = (req, res, next) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// errorHandler: every error passed to next(error) ends up here.
// Express knows this is an error handler because it has 4 parameters.
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "Server error, please try again later";

  // 1. Mongoose validation error (e.g. a required field is missing)
  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  }

  // 2. Duplicate key error (e.g. a unique field like email or hub name already exists)
  //    409 Conflict = this value is already used by another record
  else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `A record with this ${field} already exists`;
  }

  // 3. Invalid MongoDB id (e.g. /api/v1/hubs/abc)
  else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid id: ${err.value}`;
  }

  // 4. Broken JSON sent in the request body
  else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON in request body";
  }

  // Any other error: log it, and hide the details from the user
  if (statusCode === 500) {
    console.error("Server error:", err);
    message = "Server error, please try again later";
  }

  res.status(statusCode).json({ message });
};

module.exports = { notFound, errorHandler };
