const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const CampaignSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  agent: {
    type: Schema.Types.ObjectId,
    ref: "Agent", // Reference to Agent model
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: "",
  },
  countries: [
    {
      type: String,
    },
  ],
  audience: {
    type: Schema.Types.ObjectId,
    ref: "Audience", // Reference to Audience
  },
  start_date: {
    type: String,
    default: "", // format: YYYY-MM-DD
  },
  end_date: {
    type: String,
    default: "", // format: YYYY-MM-DD
  },
  start_time: {
    type: String,
    default: "", // format: HH:mm
  },
  end_time: {
    type: String,
    default: "", // format: HH:mm
  },
  design: {
    type: Schema.Types.ObjectId,
    ref: "Design", // Reference to Design
  },
  max_budget: {
    type: Number,
    default: 0,
  },
  taskNames: {
    type: [String],
    required: false,
    default: undefined,
  },
  status: {
    type: String,
    enum: ["draft", "scheduled", "active", "completed", "cancelled"],
    default: "draft",
  },
  termsAccepted: {
    type: Boolean,
    default: false,
  },
  folderId: {
    type: Schema.Types.ObjectId,
    ref: "Folder", // Reference to Folder
    default: null,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

export const Campaign = mongoose.model("Campaign", CampaignSchema);
