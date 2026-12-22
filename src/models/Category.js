const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    image: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);

categorySchema.methods.toPublic = function toPublic() {
  return {
    id: String(this._id),
    name: this.name,
    image: this.image,
    price: this.price,
  };
};

module.exports = mongoose.model('Category', categorySchema);
