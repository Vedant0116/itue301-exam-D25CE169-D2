// authorize: allows only users with certain roles to use a route.
// Always use it AFTER authGuard, because it needs req.user.
//
// Example:  router.patch("/:id", authGuard, authorize("admin"), updateHub);
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "You do not have permission to do this" });
    }
    next();
  };
};

module.exports = authorize;
