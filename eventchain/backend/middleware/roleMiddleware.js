const roleMiddleware = (roles) => (req, res, next) => {
  if (!roles.includes(req.role)) return res.status(403).json({ msg: "Access denied" });
  next();
};

module.exports = roleMiddleware;
