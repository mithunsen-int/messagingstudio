const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ImageSchema = new Schema({
  url: String,
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User', // Reference to the User model (assuming it's named 'User')
    required: true
  },
  size: Number,
  content_type: String,
  created_at: {
    type: Date,
    default: Date.now // Set default value to current timestamp
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
});


export const Image = mongoose.model('Image', ImageSchema);