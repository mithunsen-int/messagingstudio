import mongoose, { Document, Schema } from 'mongoose';

export interface IRCSPricing extends Document {
  countryId: string; // now two-character ISO code
  countryName: string;
  basic: number;
  singleRate: number;
  session: number;
  createdAt?: Date;
  updatedAt?: Date;
}

const RCSPricingSchema: Schema = new Schema<IRCSPricing>({
  countryId: {
    type: String,
    required: true,
    unique: true,
    validate: {
      validator: (v: string) => /^[A-Z]{2}$/.test(v),
      message: (props: { value: string }) => `${props.value} is not a valid ISO 2-letter country code!`
    }
  },
  countryName: { type: String, required: true },
  basic: { type: Number, required: true },
  singleRate: { type: Number, required: true },
  session: { type: Number, required: true }
}, {
  timestamps: true
});

export default mongoose.model<IRCSPricing>('RCSPricing', RCSPricingSchema); 