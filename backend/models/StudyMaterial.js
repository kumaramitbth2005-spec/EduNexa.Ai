const mongoose = require('mongoose');

const studyMaterialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, maxlength: 1000 },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
    courseName: { type: String, default: '', trim: true },
    subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject' },
    subjectName: { type: String, default: '', trim: true },
    branch: { type: String, default: '', trim: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['pdf', 'video', 'document', 'presentation', 'image', 'question-paper', 'lab-manual', 'practical', 'other'],
      required: true,
      default: 'pdf',
    },
    fileUrl: { type: String, required: true },
    publicId: { type: String, default: '' },
    storageType: { type: String, enum: ['cloudinary', 'local'], default: 'local' },
    fileName: { type: String },
    fileSize: { type: Number }, // bytes
    mimeType: { type: String },
    fileHash: { type: String, default: '', index: true },
    pageCount: { type: Number, default: 1 },
    extractedText: { type: String, default: '' },
    headings: [
      {
        title: { type: String, trim: true },
        level: { type: Number, default: 1 },
      },
    ],
    extractedQuestions: [
      {
        number: { type: String, trim: true },
        text: { type: String, trim: true },
        section: { type: String, default: '', trim: true },
        options: [{ type: String }],
      },
    ],
    processingStatus: {
      type: String,
      enum: ['uploading', 'upload_completed', 'extracting_pdf', 'extracting_questions', 'completed', 'failed'],
      default: 'completed',
    },
    processingError: { type: String, default: '' },
    extractionMethod: { type: String, default: 'pdf-parse' },
    semester: { type: Number, min: 1, max: 8 },
    tags: [{ type: String }],
    downloadCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },
    isPublic: { type: Boolean, default: true },
    isApproved: { type: Boolean, default: true }, // admin can toggle
    year: { type: Number }, // for previous year papers
    examType: { type: String }, // mid-term, end-term, etc.
  },
  { timestamps: true }
);

studyMaterialSchema.index({ course: 1, type: 1 });
studyMaterialSchema.index({ title: 'text', description: 'text', tags: 'text', subjectName: 'text', extractedText: 'text' });
studyMaterialSchema.index({ semester: 1, type: 1 });
studyMaterialSchema.index({ subjectName: 1, branch: 1 });

module.exports = mongoose.model('StudyMaterial', studyMaterialSchema);

