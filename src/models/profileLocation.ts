import mongoose from "mongoose"
const { Schema } = mongoose


const ProfileLocationSchema = new Schema({
  ip: String,
  city: String,
  countryCode: String,
  countryName: String,
  latitude: Number,
  longitude: Number,
  postal: String,
  state: String,
  countryFlagEmoji: String,
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})

const ProfileLocation = mongoose.model('ProfileLocation', ProfileLocationSchema)
export default ProfileLocation