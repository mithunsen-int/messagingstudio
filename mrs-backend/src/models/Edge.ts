const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const EdgeSchema = new Schema({
    label: String,
    type: {
        type: String,
        default: 'default' // Set default value for platform
    },
    sourceHandle: {
        type: String,
        default: 'default_0' // Set default value for platform
    },
  source: {
    type: Schema.Types.ObjectId,
    ref: 'Flow', // Reference to the User model (assuming it's named 'User')
    required: true
    },
target: {
    type: Schema.Types.ObjectId,
    ref: 'Flow', // Reference to the User model (assuming it's named 'User')
    required: true
},
    design: {
        type: Schema.Types.ObjectId,
        ref: 'Design', // Reference to the User model (assuming it's named 'User')
        required: true
    },
});


export const Edge = mongoose.model('Edge', EdgeSchema);