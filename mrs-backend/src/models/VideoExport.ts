const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const VideoExportSchema = new Schema({
  status: String,
  url: String,
  design: {
    type: Schema.Types.ObjectId,
    ref: 'Design', // Reference to the User model (assuming it's named 'User')
    required: true
  },
  created_at: {
    type: Date,
    default: Date.now // Set default value to current timestamp
  },
  completed_at: {
    type: Date,
    default: Date.now // Set default value to current timestamp
  },
});


export const VideoExport = mongoose.model('VideoExport', VideoExportSchema);