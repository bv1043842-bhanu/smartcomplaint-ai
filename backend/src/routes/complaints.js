import { Router } from 'express';
import mongoose from 'mongoose';
import { isDatabaseConnected } from '../db.js';
import { Complaint } from '../models/Complaint.js';
import { analyzeComplaint } from '../services/complaintAi.js';

const router = Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateInput(body = {}) {
  const customerName = typeof body.customerName === 'string' ? body.customerName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const complaint = typeof body.complaint === 'string' ? body.complaint.trim() : '';

  const errors = {};
  if (customerName.length < 2 || customerName.length > 100) errors.customerName = 'Enter a customer name between 2 and 100 characters.';
  if (email && (!emailPattern.test(email) || email.length > 254)) errors.email = 'Enter a valid email address.';
  if (complaint.length < 10 || complaint.length > 5000) errors.complaint = 'Complaint must be between 10 and 5,000 characters.';

  return { errors, value: { customerName, email: email || undefined, complaint } };
}

router.get('/', async (_req, res, next) => {
  try {
    if (!isDatabaseConnected()) return res.status(503).json({ message: 'Database is unavailable.' });
    const complaints = await Complaint.find().sort({ createdAt: -1 }).limit(100).lean();
    return res.json(complaints);
  } catch (error) {
    return next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) return res.status(503).json({ message: 'Database is unavailable. Try again shortly.' });
    const { errors, value } = validateInput(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ message: 'Please correct the highlighted fields.', errors });

    let analysis;
    try {
      analysis = await analyzeComplaint(value.complaint);
    } catch (error) {
      return res.status(502).json({ message: `AI classification failed: ${error.message}` });
    }

    const complaint = await Complaint.create({ ...value, ...analysis });
    return res.status(201).json(complaint);
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!isDatabaseConnected()) return res.status(503).json({ message: 'Database is unavailable.' });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid complaint id.' });
    const complaint = await Complaint.findByIdAndDelete(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found.' });
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

export default router;

