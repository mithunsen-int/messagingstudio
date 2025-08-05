const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const DesignSchema = new Schema({
  name: String,
  platform: {
    type: String,
    default: "RCS", // Set default value for platform
  },
  user: {
    type: Schema.Types.ObjectId,
    ref: "User", // Reference to the User model (assuming it's named 'User')
    required: true,
  },
  folder: {
    type: Schema.Types.ObjectId,
    ref: "Folder", // Reference to the User model (assuming it's named 'User')
    required: false,
  },
  //each design has multiple flows
  flows: [
    {
      type: Schema.Types.ObjectId,
      ref: "Flow",
    },
  ],
  edges: [
    {
      type: Schema.Types.ObjectId,
      ref: "Edge",
    },
  ],
  created_at: {
    type: Date,
    default: Date.now, // Set default value to current timestamp
  },
  updated_at: Date,
  bot_profile_picture: String,
  bot_description: String,
  bot_name: String,
  deleted: {
    type: Boolean,
    default: false,
  },
  metadata: {
    type: Schema.Types.Mixed,
    default: [],
  },
  first_flow: {
    type: Schema.Types.ObjectId,
    ref: "Flow", // Reference to the User model (assuming it's named 'User')
    required: false,
  },
});

export const Design = mongoose.model("Design", DesignSchema);
