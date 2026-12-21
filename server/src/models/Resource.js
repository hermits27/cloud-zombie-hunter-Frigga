import mongoose from 'mongoose';

export const PROVIDERS = ['aws', 'azure', 'gcp', 'other'];
export const TYPES = ['server', 'disk', 'database', 'load_balancer', 'ip_address'];
export const STATUSES = ['active', 'kept', 'buried'];

const resourceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    provider: { type: String, required: true, enum: PROVIDERS },
    type: { type: String, required: true, enum: TYPES },
    owner: { type: String, trim: true, maxlength: 100, default: '' },
    monthlyCostInr: { type: Number, required: true, min: 0 },
    avgCpuPercent: { type: Number, min: 0, max: 100, default: null },
    lastUsedAt: { type: Date, default: null },
    attached: { type: Boolean, default: true },

    status: { type: String, enum: STATUSES, default: 'active' },
    keepReason: { type: String, default: null },
    keptAt: { type: Date, default: null },
    buriedAt: { type: Date, default: null },
    costAtBurialInr: { type: Number, default: null },
  },
  { timestamps: true, versionKey: false },
);

resourceSchema.index({ name: 1, provider: 1 }, { unique: true });

export const Resource = mongoose.model('Resource', resourceSchema);
