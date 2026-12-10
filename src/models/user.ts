import mongoose from "mongoose";

const schema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  userName: {
    type: String,
    sparse: true,
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  isPhoneVerified: {
    type: Boolean,
    default: false,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  phone: {
    type: String,
    default: "",
  },
  country: {
    type: String,
    default: "",
  },
  password: {
    type: String,
    required: true,
  },
  created_at: {
    type: String,
    required: true,
  },
  updated_at: {
    type: String,
  },
  favorites: {
    type: String,
    ref: "favorite",
  },
  watch_list: {
    type: String,
  },
});

if (process.env.NODE_ENV !== "production" && mongoose.models.user) {
  delete mongoose.models.user;
}

const userModel = mongoose.models.user || mongoose.model("user", schema);

export { userModel };
