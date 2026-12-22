const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, default: '' },
    subject: { type: String, default: 'General Inquiry' },
    message: { type: String, required: true },
    status: { type: String, enum: ['New', 'Reviewed'], default: 'New' },
  },
  { timestamps: true },
);

contactMessageSchema.methods.toPublic = function toPublic() {
  return {
    id: String(this._id),
    name: this.name,
    email: this.email,
    phone: this.phone,
    subject: this.subject,
    message: this.message,
    status: this.status,
    createdAt: this.createdAt ? this.createdAt.toISOString().slice(0, 10) : '',
  };
};

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
