import mongoose, { Document, Schema } from 'mongoose';

export interface IBrand extends Document {
  name: string;
  description?: string;
  website?: string;
  logo?: string;
  privacyPolicy?: string;
  termsOfService?: string;
}

const BrandSchema: Schema = new Schema<IBrand>({
  name: { type: String, required: true },
  description: { type: String },
  website: { type: String },
  logo: { type: String },
  privacyPolicy: { type: String },
  termsOfService: { type: String },
});

export default mongoose.model<IBrand>('Brand', BrandSchema);
