import mongoose, { Schema, Document } from 'mongoose';

export interface IReport extends Document {
  song: mongoose.Types.ObjectId;
  songSlug: string;
  songTitle: string;
  message: string;
  reportedBy?: mongoose.Types.ObjectId;
  status: 'open' | 'resolved' | 'dismissed';
  resolvedBy?: mongoose.Types.ObjectId;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    song: { type: Schema.Types.ObjectId, ref: 'Song', required: true },
    songSlug: { type: String, required: true },
    songTitle: { type: String, required: true },
    message: { type: String, required: true },
    reportedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    status: {
      type: String,
      enum: ['open', 'resolved', 'dismissed'],
      default: 'open',
      index: true,
    },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    resolvedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.models.Report ??
  mongoose.model<IReport>('Report', ReportSchema);
