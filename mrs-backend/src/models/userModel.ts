const mongoose = require("mongoose");
const Schema = mongoose.Schema;
const passportLocalMongoose = require("passport-local-mongoose");

const UserSchema = new Schema({
  username: String,
  password: String,
  email: String,
  firstName: String,
  lastName: String,
  clientId: String,
  resetPasswordCode: String,
  resetPasswordExpires: Date,
  stripeCustomerId: String,
  name: String,
  phone: String,
  newsletterBool: { type: Boolean, default: false },
  mobileMarketingBool: { type: Boolean, default: false },
  profilePicture: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
  deletedAt: { type: Date, default: null },
});

UserSchema.plugin(passportLocalMongoose);

export const User = mongoose.model("User", UserSchema);
