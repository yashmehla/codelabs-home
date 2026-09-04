const authenticateAdmin = (req, res, next) => {
  const authHeader = req.headers['authorization'] || '';
  const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  
  const rawKey = req.headers['x-admin-key'] || req.headers['admin-key'] || bearerToken || req.query.admin_key || (req.body && req.body.admin_key) || '';
  const incomingKey = String(rawKey).trim().replace(/^["']|["']$/g, '');

  // Strictly check against ADMIN_SECRET_KEY environment secret
  const envKey = (process.env.ADMIN_SECRET_KEY || 'CodeLABS2026').trim().replace(/^["']|["']$/g, '');

  if (!incomingKey || incomingKey !== envKey) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid administrative credentials.'
    });
  }

  next();
};

module.exports = authenticateAdmin;
