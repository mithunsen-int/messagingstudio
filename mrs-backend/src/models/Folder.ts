const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const FolderSchema = new Schema({
  name: String,
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User', // Reference to the User model (assuming it's named 'User')
    required: true
  },
  folder: {
    type: Schema.Types.ObjectId,
    ref: 'Folder', // Reference to the User model (assuming it's named 'User')
    required: false
  },
  created_at: {
    type: Date,
    default: Date.now // Set default value to current timestamp
  },
  updated_at: Date,
  deleted: {
    type: Boolean,
    default: false
  },
});


export const Folder = mongoose.model('Folder', FolderSchema);
