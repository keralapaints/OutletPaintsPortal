import mongoose from 'mongoose';

export const ROLES = ['admin'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'admin' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  return { _id: this._id, name: this.name, email: this.email, role: this.role };
};

export const User = mongoose.model('User', userSchema);
