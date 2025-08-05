import { stat } from "fs";

const mongoose = require("mongoose");
const Schema = mongoose.Schema;


const AudienceSchema = new Schema({
  name: {
    type: String,
    default: 'Audience Group'
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  status: {
    type: String,
    enum: ['processing', 'completed', 'error'],
    default: 'processing',
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});

export const Audience = mongoose.model("Audience", AudienceSchema);
