const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const MessageSchema = new Schema({
  text: String,
  rich_message: Schema.Types.Mixed,
//  Example of structure
// {
//  suggestions : [ -> These are simple quick reply buttons. They are referenced by edges that have their index number (e.g. "1", starting from 1) as source handle
//    {text: 'First suggestion'}
//    {text: 'rich card second suggestion'}
//   ],
//   image: "image_url", //used for media
//   cards: [
//     suggestions: ''
//   ],
// }
  type: String, //text, media, suggestions, rich_card, carousel
  from_bot: Boolean,
  flow: {
    type: Schema.Types.ObjectId,
    ref: 'Flow', // Reference to the User model (assuming it's named 'User')
    required: true
  },
  metadata: Schema.Types.Mixed,
});


export const Message = mongoose.model('Message', MessageSchema);