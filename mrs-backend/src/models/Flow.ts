const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const FlowSchema = new Schema({
  name: String,
  position_x: Number,
  position_y: Number,
  design: {
    type: Schema.Types.ObjectId,
    ref: 'Design', // Reference to the User model (assuming it's named 'User')
    required: true
  },
  type: {
    type: String,
    default: 'default' // Set default value for platform
  },
  messages: [{
    type: Schema.Types.ObjectId,
    ref: 'Message'
  }],
});


export const Flow = mongoose.model('Flow', FlowSchema);