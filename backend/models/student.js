const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    rollNo: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    marks: { type: [Number], required: true },
    total: { type: Number, required: true },
    percentage: { type: Number, required: true },
    grade: { type: String, required: true },
    status: { type: String, enum: ['PASS', 'FAIL'], required: true }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);