import mongoose from 'mongoose';

export const CATEGORIES = ['Billing', 'Technical', 'Account', 'Delivery', 'Product', 'Service', 'Other'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const complaintSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    complaint: { type: String, required: true, trim: true, maxlength: 5000 },
    category: { type: String, required: true, enum: CATEGORIES },
    priority: { type: String, required: true, enum: PRIORITIES },
    summary: { type: String, required: true, trim: true, maxlength: 600 }
  },
  { timestamps: true }
);

export const Complaint = mongoose.model('Complaint', complaintSchema);

