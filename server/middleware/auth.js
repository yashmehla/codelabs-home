const authenticateAdmin = (req, res, next) => {
  const secretKey = req.headers['x-admin-key'] || req.query.admin_key || req.body.admin_key;
  const validKey = process.env.ADMIN_SECRET_KEY || 'CodeLABS2026';

  if (!secretKey || secretKey !== validKey) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid administrative credentials.'
    });
  }

  next();
};

module.exports = authenticateAdmin;
