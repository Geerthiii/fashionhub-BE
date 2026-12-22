const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    discountLabel: { type: String, default: '' },
    badge: { type: String, default: '' },
    badgeColor: { type: String, default: '#6E0A21' },
    badgeTextColor: { type: String, default: '#FFFFFF' },
    image: { type: String, required: true },
    gallery: [{ type: String }],
    category: {
      type: String,
      required: true,
    },
    collection: { type: String, default: 'Signature Silk' },
    fabric: { type: String, default: 'Pure Silk' },
    weave: { type: String, default: 'Traditional Zari' },
    occasion: { type: String, default: 'Wedding, Festive' },
    texture: { type: String, default: 'Rich & Lustrous' },
    colorOptions: [{ type: String }],
    care: { type: String, default: 'Dry clean only.' },
    description: { type: String, default: '' },
    stock: { type: Number, default: 10, min: 0 },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, suppressReservedKeysWarning: true },
);

productSchema.index({ name: 'text', collection: 'text', fabric: 'text', occasion: 'text' });

productSchema.methods.toPublic = function toPublic() {
  return {
    id: String(this._id),
    sku: this.sku,
    name: this.name,
    price: this.price,
    mrp: this.mrp,
    discountLabel: this.discountLabel,
    badge: this.badge || undefined,
    badgeColor: this.badgeColor,
    badgeTextColor: this.badgeTextColor,
    image: this.image,
    gallery: this.gallery && this.gallery.length ? this.gallery : [this.image],
    category: this.category,
    collection: this.get('collection'),
    fabric: this.fabric,
    weave: this.weave,
    occasion: this.occasion,
    texture: this.texture,
    colorOptions: this.colorOptions && this.colorOptions.length ? this.colorOptions : ['Royal Maroon'],
    care: this.care,
    description: this.description,
    stock: this.stock,
    rating: this.rating,
    reviewCount: this.reviewCount,
  };
};

module.exports = mongoose.model('Product', productSchema);
