import mongoose from "mongoose"
const { Schema } = mongoose

const ProfileVerifyCodeSchema = new Schema({
  address: String,
  email: String,
  code: String,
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
  },
})


const ProfileVerifyCode = mongoose.model('ProfileVerifyCode', ProfileVerifyCodeSchema)
export default ProfileVerifyCode