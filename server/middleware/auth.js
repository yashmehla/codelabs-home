const StaffUser = require('../models/StaffUser');
const { VALID_PERMISSIONS } = require('../models/StaffUser');
const { getEnvAdminSecret, safeCompareSecret, verifySessionToken } = require('../utils/authTokens');

const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'] || '';
    const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    const rawKey =
      req.headers['x-admin-key'] ||
      req.headers['admin-key'] ||
      bearerToken ||
      req.query.admin_key ||
      (req.body && req.body.admin_key) ||
      '';
    const incomingKey = String(rawKey).trim().replace(/^["']|["']$/g, '');

    if (!incomingKey) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Administrative credentials required.'
      });
    }

    // 1. Direct env secret check (Superuser backward-compatible)
    const envKey = getEnvAdminSecret();
    if (safeCompareSecret(incomingKey, envKey)) {
      req.adminUser = {
        userId: 'admin',
        username: 'admin',
        displayName: 'Superuser',
        roleLabel: 'Superuser',
        isSuperuser: true,
        permissions: [...VALID_PERMISSIONS, 'staff']
      };
      return next();
    }

    // 2. Signed session token check
    const parsed = verifySessionToken(incomingKey);
    if (!parsed) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: Invalid or expired session.'
      });
    }

    if (parsed.isSuperuser && parsed.userId === 'admin') {
      req.adminUser = {
        userId: 'admin',
        username: 'admin',
        displayName: 'Superuser',
        roleLabel: 'Superuser',
        isSuperuser: true,
        permissions: [...VALID_PERMISSIONS, 'staff']
      };
      return next();
    }

    const staff = await StaffUser.findById(parsed.userId).lean();
    if (!staff || !staff.active) {
      return res.status(401).json({
        success: false,
        message: 'Account disabled or removed.'
      });
    }

    req.adminUser = {
      userId: String(staff._id),
      username: staff.username,
      displayName: staff.displayName,
      roleLabel: staff.roleLabel || 'Operator',
      isSuperuser: false,
      permissions: Array.isArray(staff.permissions) ? staff.permissions : []
    };
    return next();
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Authentication error.' });
  }
};

const requirePermission = (permission) => (req, res, next) => {
  authenticateAdmin(req, res, () => {
    const user = req.adminUser;
    if (user?.isSuperuser || (Array.isArray(user?.permissions) && user.permissions.includes(permission))) {
      return next();
    }
    return res.status(403).json({
      success: false,
      message: `Forbidden: Missing "${permission}" permission.`
    });
  });
};

const requireSuperuser = (req, res, next) => {
  if (!req.adminUser?.isSuperuser) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Superuser access required.'
    });
  }
  return next();
};

module.exports = authenticateAdmin;
module.exports.authenticateAdmin = authenticateAdmin;
module.exports.requirePermission = requirePermission;
module.exports.requireSuperuser = requireSuperuser;
