import mongoose from 'mongoose';

// A single document (key: 'app') holding portal-wide settings.
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'app' },
    companyName: { type: String, trim: true, maxlength: 80, default: 'Kerala Paints' },
    // Rupee value of one point ("1 point = 150" on the points sheet).
    pointValue: { type: Number, min: 0, default: 150 },
  },
  { timestamps: true }
);

export const Setting = mongoose.model('Setting', settingSchema);
