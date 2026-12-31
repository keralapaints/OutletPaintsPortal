import mongoose from 'mongoose';

export const UNITS = ['L', 'Kg', 'Nos'];

// One sellable pack of a product, e.g. the 20 L bucket, and the points it earns.
const packSchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true, maxlength: 30 },
  size: { type: Number, required: true, min: 0 },
  points: { type: Number, required: true, min: 0 },
  isActive: { type: Boolean, default: true },
});

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 80 },
    unit: { type: String, enum: UNITS, default: 'L' },
    // Swatch colour used to recognise the product in forms, tables and charts.
    color: { type: String, default: '#7A8B99', match: /^#[0-9a-fA-F]{6}$/ },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    packs: { type: [packSchema], default: [] },
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema);
