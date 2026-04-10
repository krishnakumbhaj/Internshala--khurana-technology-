import mongoose, { Schema, Document } from 'mongoose';

export type ApplicationStatus = 'Applied' | 'Phone Screen' | 'Interview' | 'Offer' | 'Rejected';

export interface Application extends Document {
  userId: mongoose.Types.ObjectId;
  company: string;
  role: string;
  status: ApplicationStatus;
  jobDescriptionLink?: string;
  notes?: string;
  salaryRange?: string;
  location?: string;
  seniority?: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  resumeSuggestions: string[];
  dateApplied: Date;
  createdAt: Date;
  updatedAt: Date;
}

const applicationSchema: Schema<Application> = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: String, required: [true, 'Company name is required'], trim: true },
    role: { type: String, required: [true, 'Role is required'], trim: true },
    status: {
      type: String,
      enum: ['Applied', 'Phone Screen', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
    },
    jobDescriptionLink: { type: String, trim: true },
    notes: { type: String, trim: true },
    salaryRange: { type: String, trim: true },
    location: { type: String, trim: true },
    seniority: { type: String, trim: true },
    requiredSkills: { type: [String], default: [] },
    niceToHaveSkills: { type: [String], default: [] },
    resumeSuggestions: { type: [String], default: [] },
    dateApplied: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const ApplicationModel =
  (mongoose.models.Application as mongoose.Model<Application>) ||
  mongoose.model<Application>('Application', applicationSchema);

export default ApplicationModel;