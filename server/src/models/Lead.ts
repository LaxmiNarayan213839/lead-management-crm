import mongoose, { Schema, type InferSchemaType, type Model } from 'mongoose';

export const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'converted', 'lost'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_SOURCES = [
  'Website',
  'Referral',
  'Social Media',
  'Email Campaign',
  'Cold Call',
  'Event',
  'Advertisement',
] as const;
export type LeadSource = (typeof LEAD_SOURCES)[number];

const activitySchema = new Schema(
  {
    type: {
      type: String,
      enum: ['created', 'updated', 'status_changed', 'note', 'contacted'],
      required: true,
    },
    message: { type: String, required: true },
    at: { type: Date, default: Date.now },
  },
  { _id: true },
);

const leadSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, index: true },
    email: { type: String, required: true, trim: true, lowercase: true, index: true },
    phone: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true, index: true },
    status: { type: String, enum: LEAD_STATUSES, default: 'new', index: true },
    source: { type: String, enum: LEAD_SOURCES, default: 'Website' },
    notes: { type: String, default: '' },
    value: { type: Number, default: 0, min: 0 },
    activities: { type: [activitySchema], default: [] },
  },
  { timestamps: true },
);

leadSchema.index({ name: 'text', email: 'text', company: 'text' });

leadSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: Record<string, unknown>) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

export type LeadDoc = InferSchemaType<typeof leadSchema>;

export const Lead: Model<LeadDoc> =
  (mongoose.models.Lead as Model<LeadDoc>) || mongoose.model<LeadDoc>('Lead', leadSchema);
