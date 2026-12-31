import mongoose from 'mongoose';

// Target points for one outlet in one month. When a month has no record here,
// the outlet's default targets are used.
const targetSchema = new mongoose.Schema(
  {
    outlet: { type: mongoose.Schema.Types.ObjectId, ref: 'Outlet', required: true },
    month: { type: String, required: true }, // 'YYYY-MM'
    dailyTarget: { type: Number, min: 0, default: 0 },
    monthlyTarget: { type: Number, min: 0, default: 0 },
  },
  { timestamps: true }
);

targetSchema.index({ outlet: 1, month: 1 }, { unique: true });

export const Target = mongoose.model('Target', targetSchema);
