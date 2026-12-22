const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true, lowercase: true },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
    paymentMethod: {
      type: String,
      enum: ['COD', 'ONLINE'],
      default: 'COD',
    },
    paymentStatus: {
      type: String,
      enum: ['Pending on Delivery', 'Paid', 'Coming Soon'],
      default: 'Pending on Delivery',
    },
    shippingAddress: {
      fullName: String,
      phone: String,
      street: String,
      city: String,
      state: String,
      pincode: String,
    },
    items: [
      {
        key: String,
        productId: String,
        name: String,
        price: Number,
        image: String,
        quantity: Number,
        variantLabel: String,
      },
    ],
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    shipping: { type: Number, default: 0 },
    total: { type: Number, required: true },
    couponCode: { type: String, default: '' },
  },
  { timestamps: true },
);

orderSchema.methods.toPublic = function toPublic() {
  return {
    id: String(this._id),
    orderNumber: this.orderNumber,
    createdAt: this.createdAt ? this.createdAt.toISOString().slice(0, 10) : '',
    customerName: this.customerName,
    customerEmail: this.customerEmail,
    status: this.status,
    paymentMethod: this.paymentMethod,
    paymentStatus: this.paymentStatus,
    shippingAddress: {
      id: String(this._id),
      ...this.shippingAddress,
    },
    items: this.items,
    subtotal: this.subtotal,
    discount: this.discount,
    shipping: this.shipping,
    total: this.total,
    couponCode: this.couponCode || undefined,
  };
};

module.exports = mongoose.model('Order', orderSchema);
