const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const MSISDNSchema = new Schema({
  audience: {
    type: Schema.Types.ObjectId,
    ref: "Audience",
    required: true
  },
  number: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        // Basic phone number validation (can be enhanced as needed)
        return /^\+?[1-9]\d{1,14}$/.test(v);
      },
      message: (props: { value: string }) => `${props.value} is not a valid phone number!`
    }
  },
  country: {
    type: String,
    required: false,
    validate: {
      validator: function(v: string) {
        // Validate 2-letter ISO country code
        return /^[A-Z]{2}$/.test(v);
      },
      message: (props: { value: string }) => `${props.value} is not a valid ISO 2-letter country code`
    }
  },
  rbm_enabled: {
    type: Boolean,
    default: false
  }
});

export const MSISDN = mongoose.model("MSISDN", MSISDNSchema);