const express = require('express');
const router = express.Router();
const StaffUser = require('../models/StaffUser');
const { VALID_PERMISSIONS } = require('../models/StaffUser');
const authenticateAdmin = require('../middleware/auth');
const { requireSuperuser } = require('../middleware/auth');
const {
  MIN_PASSWORD_LENGTH,
  MAX_PASSWORD_LENGTH,
  getEnvAdminSecret,
  safeCompareSecret,
  hashPassword,
  verifyPassword,
  signSessionToken
} = require('../utils/authTokens');
const { getClientIp, createRateLimiter } = require('../utils/security');

const checkLoginRateLimit = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 15 });
const checkPwdChangeRateLimit = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 10 });

const sanitizeUser = (u) => ({
  _id: String(u._id),
  username: u.username,
  displayName: u.displayName,
  roleLabel: u.roleLabel || 'Operator',
  permissions: Array.isArray(u.permissions) ? u.permissions : [],
  active: Boolean(u.active),
  lastLoginAt: u.lastLoginAt,
  createdAt: u.createdAt
});

// POST /api/admin/login - Superuser ('admin' + env secret) OR Staff/Operator account login
router.post('/login', async (req, res) => {
  try {
    if (!checkLoginRateLimit(getClientIp(req))) {
      return res.status(429).json({
        success: false,
        message: 'Too many sign-in attempts. Please wait a few minutes and try again.'
      });
    }

    const envKey = getEnvAdminSecret();
    if (!envKey) {
      return res.status(500).json({
        success: false,
        message: 'Server misconfiguration: ADMIN_SECRET_KEY environment variable is not set.'
      });
    }

    const rawUsername = typeof req.body?.username === 'string'
      ? req.body.username.trim().toLowerCase()
      : 'admin';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!rawUsername || !password) {
      return res.status(400).json({ success: false, message: 'Username and password are required.' });
    }

    if (rawUsername === 'admin') {
      if (!safeCompareSecret(password, envKey)) {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' });
      }
      const user = {
        userId: 'admin',
        username: 'admin',
        displayName: 'Superuser',
        roleLabel: 'Superuser',
        isSuperuser: true,
        permissions: [...VALID_PERMISSIONS, 'staff']
      };
      const token = signSessionToken({ userId: 'admin', username: 'admin', isSuperuser: true, tokenVersion: 0 });
      return res.json({ success: true, token, user });
    }

    const staff = await StaffUser.findOne({ username: rawUsername });
    if (!staff || !staff.active || !verifyPassword(password, staff.passwordHash)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials.'
      });
    }

    staff.lastLoginAt = new Date();
    await staff.save();

    const user = {
      userId: String(staff._id),
      username: staff.username,
      displayName: staff.displayName,
      roleLabel: staff.roleLabel || 'Operator',
      isSuperuser: false,
      permissions: staff.permissions || []
    };
    const token = signSessionToken({
      userId: String(staff._id),
      username: staff.username,
      isSuperuser: false,
      tokenVersion: typeof staff.tokenVersion === 'number' ? staff.tokenVersion : 0
    });

    return res.json({ success: true, token, user });
  } catch (error) {
    console.error('[POST /api/admin/login]', error);
    return res.status(500).json({ success: false, message: 'Login failed.' });
  }
});

// GET /api/admin/me - Get current logged-in user and fresh permissions
router.get('/me', authenticateAdmin, (req, res) => {
  res.json({ success: true, user: req.adminUser });
});

// POST /api/admin/change-password - Logged-in operator/admin changes own password
router.post('/change-password', authenticateAdmin, async (req, res) => {
  try {
    if (req.adminUser?.isSuperuser) {
      return res.status(400).json({
        success: false,
        message: 'Superuser password is managed via ADMIN_SECRET_KEY in environment settings.'
      });
    }

    if (!checkPwdChangeRateLimit(`${getClientIp(req)}:${req.adminUser.userId}`)) {
      return res.status(429).json({
        success: false,
        message: 'Too many password change attempts. Please wait a few minutes and try again.'
      });
    }

    const { currentPassword, newPassword, displayName } = req.body || {};
    if (
      typeof currentPassword !== 'string' ||
      !currentPassword ||
      typeof newPassword !== 'string' ||
      newPassword.length < MIN_PASSWORD_LENGTH
    ) {
      return res.status(400).json({
        success: false,
        message: `Current password and a new password (at least ${MIN_PASSWORD_LENGTH} characters) are required.`
      });
    }
    if (newPassword.length > MAX_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `New password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`
      });
    }

    const staff = await StaffUser.findById(req.adminUser.userId);
    if (!staff || !staff.active) {
      return res.status(404).json({ success: false, message: 'Account not found or inactive.' });
    }

    if (!verifyPassword(currentPassword, staff.passwordHash)) {
      return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
    }

    staff.passwordHash = hashPassword(newPassword);
    staff.tokenVersion = (typeof staff.tokenVersion === 'number' ? staff.tokenVersion : 0) + 1;
    if (typeof displayName === 'string' && displayName.trim()) {
      staff.displayName = displayName.trim().slice(0, 80);
    }
    await staff.save();

    const token = signSessionToken({
      userId: String(staff._id),
      username: staff.username,
      isSuperuser: false,
      tokenVersion: staff.tokenVersion
    });

    return res.json({
      success: true,
      token,
      message: 'Password updated successfully.',
      user: {
        userId: String(staff._id),
        username: staff.username,
        displayName: staff.displayName,
        roleLabel: staff.roleLabel,
        isSuperuser: false,
        permissions: staff.permissions || []
      }
    });
  } catch (error) {
    console.error('[POST /api/admin/change-password]', error);
    return res.status(500).json({ success: false, message: 'Failed to change password.' });
  }
});

// GET /api/admin/users - Superuser lists all staff/admin accounts
router.get('/users', authenticateAdmin, requireSuperuser, async (req, res) => {
  try {
    const users = await StaffUser.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, users: users.map(sanitizeUser) });
  } catch (error) {
    console.error('[GET /api/admin/users]', error);
    res.status(500).json({ success: false, message: 'Failed to load staff users.' });
  }
});

// POST /api/admin/users - Superuser creates a new admin or operator account
router.post('/users', authenticateAdmin, requireSuperuser, async (req, res) => {
  try {
    const { username, displayName, password, permissions, roleLabel } = req.body || {};
    const cleanUsername = typeof username === 'string' ? username.trim().toLowerCase() : '';

    if (!cleanUsername || !/^[a-z0-9._-]{2,40}$/.test(cleanUsername)) {
      return res.status(400).json({
        success: false,
        message: 'Username must be 2-40 characters (letters, numbers, ., _, -).'
      });
    }
    if (cleanUsername === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Username "admin" is reserved for the Superuser account.'
      });
    }
    if (typeof displayName !== 'string' || !displayName.trim()) {
      return res.status(400).json({ success: false, message: 'Display name is required.' });
    }
    if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
      });
    }
    if (password.length > MAX_PASSWORD_LENGTH) {
      return res.status(400).json({
        success: false,
        message: `Password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`
      });
    }

    const filteredPerms = Array.isArray(permissions)
      ? [...new Set(permissions.filter((p) => VALID_PERMISSIONS.includes(p)))]
      : [];

    const existing = await StaffUser.findOne({ username: cleanUsername });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Username already exists.' });
    }

    const derivedRole =
      typeof roleLabel === 'string' && roleLabel.trim()
        ? roleLabel.trim().slice(0, 60)
        : filteredPerms.length === VALID_PERMISSIONS.length
          ? 'Admin'
          : 'Operator';

    const created = await StaffUser.create({
      username: cleanUsername,
      displayName: displayName.trim().slice(0, 80),
      passwordHash: hashPassword(password),
      roleLabel: derivedRole,
      permissions: filteredPerms,
      active: true,
      tokenVersion: 0
    });

    res.status(201).json({
      success: true,
      user: sanitizeUser(created),
      message: `Account @${created.username} created.`
    });
  } catch (error) {
    console.error('[POST /api/admin/users]', error);
    res.status(500).json({ success: false, message: 'Failed to create account.' });
  }
});

// PATCH /api/admin/users/:id - Superuser updates roles, active status, display name, or password
router.patch('/users/:id', authenticateAdmin, requireSuperuser, async (req, res) => {
  try {
    const staff = await StaffUser.findById(req.params.id);
    if (!staff) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }

    const { displayName, permissions, roleLabel, active, password } = req.body || {};
    let bumpVersion = false;

    if (typeof displayName === 'string' && displayName.trim()) {
      staff.displayName = displayName.trim().slice(0, 80);
    }
    if (Array.isArray(permissions)) {
      staff.permissions = [...new Set(permissions.filter((p) => VALID_PERMISSIONS.includes(p)))];
    }
    if (typeof roleLabel === 'string' && roleLabel.trim()) {
      staff.roleLabel = roleLabel.trim().slice(0, 60);
    }
    if (typeof active === 'boolean') {
      staff.active = active;
      if (!active) bumpVersion = true;
    }
    if (typeof password === 'string' && password.length > 0) {
      if (password.length < MIN_PASSWORD_LENGTH) {
        return res.status(400).json({
          success: false,
          message: `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`
        });
      }
      if (password.length > MAX_PASSWORD_LENGTH) {
        return res.status(400).json({
          success: false,
          message: `New password must be ${MAX_PASSWORD_LENGTH} characters or fewer.`
        });
      }
      staff.passwordHash = hashPassword(password);
      bumpVersion = true;
    }
    if (bumpVersion) {
      staff.tokenVersion = (typeof staff.tokenVersion === 'number' ? staff.tokenVersion : 0) + 1;
    }

    await staff.save();
    res.json({ success: true, user: sanitizeUser(staff), message: `Updated @${staff.username}.` });
  } catch (error) {
    console.error('[PATCH /api/admin/users/:id]', error);
    res.status(500).json({ success: false, message: 'Failed to update account.' });
  }
});

// DELETE /api/admin/users/:id - Superuser deletes a staff/operator account
router.delete('/users/:id', authenticateAdmin, requireSuperuser, async (req, res) => {
  try {
    const deleted = await StaffUser.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Account not found.' });
    }
    res.json({ success: true, message: `Deleted account @${deleted.username}.` });
  } catch (error) {
    console.error('[DELETE /api/admin/users/:id]', error);
    res.status(500).json({ success: false, message: 'Failed to delete account.' });
  }
});

module.exports = router;
