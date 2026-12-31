import mongoose from 'mongoose';

const outletSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    // Optional short code, e.g. "KTM-01". Unique when present.
    code: { type: String, trim: true, uppercase: true, maxlength: 20, unique: true, sparse: true },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    contactPerson: { type: String, trim: true, maxlength: 80, default: '' },
    phone: { type: String, trim: true, maxlength: 20, default: '' },
    // Default targets. A specific month can override these on the Targets page.
    dailyTarget: { type: Number, min: 0, default: 0 },
    monthlyTarget: { type: Number, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Outlet = mongoose.model('Outlet', outletSchema);
