import mongoose from 'mongoose';

// One line of a day's sales. Product name, pack and points are copied in at the time
// of saving, so later changes to a product never alter points that were already recorded.
const entryItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    packId: { type: mongoose.Schema.Types.ObjectId, required: true },
    packLabel: { type: String, required: true },
    packSize: { type: Number, required: true },
    unit: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
    pointsPerPack: { type: Number, required: true, min: 0 },
    points: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

// One outlet's points for one day.
const entrySchema = new mongoose.Schema(
  {
    outlet: { type: mongoose.Schema.Types.ObjectId, ref: 'Outlet', required: true },
    date: { type: String, required: true }, // 'YYYY-MM-DD'
    month: { type: String, required: true }, // 'YYYY-MM', kept for fast monthly reports
    items: { type: [entryItemSchema], default: [] },
    totalPacks: { type: Number, default: 0 },
    totalPoints: { type: Number, default: 0 },
    // Rupee value of a point on the day this was saved.
    pointValue: { type: Number, default: 0 },
    notes: { type: String, trim: true, maxlength: 500, default: '' },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

entrySchema.index({ outlet: 1, date: 1 }, { unique: true });
entrySchema.index({ date: 1 });
entrySchema.index({ month: 1 });

export const Entry = mongoose.model('Entry', entrySchema);
