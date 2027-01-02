const mongoose = require('mongoose');

const VALID_PERMISSIONS = ['news', 'events', 'certificates', 'members', 'operations'];

const staffUserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 2,
      maxlength: 40
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80
    },
    passwordHash: {
      type: String,
      required: true
    },
    roleLabel: {
      type: String,
      trim: true,
      default: 'Operator'
    },
    permissions: {
      type: [String],
      enum: VALID_PERMISSIONS,
      default: []
    },
    active: {
      type: Boolean,
      default: true
    },
    tokenVersion: {
      type: Number,
      default: 0
    },
    lastLoginAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('StaffUser', staffUserSchema);
module.exports.VALID_PERMISSIONS = VALID_PERMISSIONS;
