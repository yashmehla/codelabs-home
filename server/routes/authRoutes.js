const express = require('express');
const router = express.Router();
const StaffUser = require('../models/StaffUser');
const { VALID_PERMISSIONS } = require('../models/StaffUser');
const authenticateAdmin = require('../middleware/auth');
const { requireSuperuser } = require('../middleware/auth');
const {
  getEnvAdminSecret,
  safeCompareSecret,
  hashPassword,
  verifyPassword,
  signSessionToken
} = require('../utils/authTokens');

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
    const rawUsername = String(req.body?.username || 'admin').trim().toLowerCase();
    const password = String(req.body?.password || '').trim();

    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required.' });
    }

    const envKey = getEnvAdminSecret();
    if (rawUsername === 'admin' && safeCompareSecret(password, envKey)) {
      const user = {
        userId: 'admin',
        username: 'admin',
        displayName: 'Superuser',
        roleLabel: 'Superuser',
        isSuperuser: true,
        permissions: [...VALID_PERMISSIONS, 'staff']
      };
      const token = signSessionToken({ userId: 'admin', username: 'admin', isSuperuser: true });
      return res.json({ success: true, token, user });
    }

    const staff = await StaffUser.findOne({ username: rawUsername });
    if (!staff || !verifyPassword(password, staff.passwordHash)) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password.'
      });
    }

    if (!staff.active) {
      return res.status(403).json({
        success: false,
        message: 'This account has been disabled by the superuser.'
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
      isSuperuser: false
    });

    return res.json({ success: true, token, user });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Login failed.' });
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

    const { currentPassword, newPassword, displayName } = req.body || {};
    if (!currentPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Current password and a new password (at least 6 characters) are required.'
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
    if (typeof displayName === 'string' && displayName.trim()) {
      staff.displayName = displayName.trim();
    }
    await staff.save();

    return res.json({
      success: true,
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
    return res.status(500).json({ success: false, message: error.message || 'Failed to change password.' });
  }
});

// GET /api/admin/users - Superuser lists all staff/admin accounts
router.get('/users', authenticateAdmin, requireSuperuser, async (req, res) => {
  try {
    const users = await StaffUser.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, users: users.map(sanitizeUser) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/admin/users - Superuser creates a new admin or operator account
router.post('/users', authenticateAdmin, requireSuperuser, async (req, res) => {
  try {
    const { username, displayName, password, permissions, roleLabel } = req.body || {};
    const cleanUsername = String(username || '').trim().toLowerCase();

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
    if (!displayName || !String(displayName).trim()) {
      return res.status(400).json({ success: false, message: 'Display name is required.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.'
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
      roleLabel && String(roleLabel).trim()
        ? String(roleLabel).trim()
        : filteredPerms.length === VALID_PERMISSIONS.length
          ? 'Admin'
          : 'Operator';

    const created = await StaffUser.create({
      username: cleanUsername,
      displayName: String(displayName).trim(),
      passwordHash: hashPassword(password),
      roleLabel: derivedRole,
      permissions: filteredPerms,
      active: true
    });

    res.status(201).json({
      success: true,
      user: sanitizeUser(created),
      message: `Account @${created.username} created.`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to create account.' });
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
    if (typeof displayName === 'string' && displayName.trim()) {
      staff.displayName = displayName.trim();
    }
    if (Array.isArray(permissions)) {
      staff.permissions = [...new Set(permissions.filter((p) => VALID_PERMISSIONS.includes(p)))];
    }
    if (typeof roleLabel === 'string' && roleLabel.trim()) {
      staff.roleLabel = roleLabel.trim();
    }
    if (typeof active === 'boolean') {
      staff.active = active;
    }
    if (typeof password === 'string' && password.trim()) {
      if (password.trim().length < 6) {
        return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
      }
      staff.passwordHash = hashPassword(password.trim());
    }

    await staff.save();
    res.json({ success: true, user: sanitizeUser(staff), message: `Updated @${staff.username}.` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to update account.' });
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
    res.status(500).json({ success: false, message: error.message || 'Failed to delete account.' });
  }
});

module.exports = router;
