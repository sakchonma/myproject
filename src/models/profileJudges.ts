import mongoose from "mongoose"
import {
  STATUS_JUDGES
} from "../consts/profile"
const { Schema } = mongoose

const ProfileJudgesSchema = new Schema({
  firstName: String,
  lastName: String,
  citizenPhoto: String,
  phone: String,
  email: String,
  profileVerifyCodePhoto: String,
  linkIn: String,
  imageLinkin: String,
  verifyCodeJudges: {
    type: Schema.Types.ObjectId,
    ref: 'ProfileVerifyCode'
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  status: {
    type: String,
    default: STATUS_JUDGES[0],
    enum: STATUS_JUDGES
  },
  active: {
    type: Boolean,
    default: true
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

const ProfileJudges = mongoose.model('ProfileJudges', ProfileJudgesSchema)
export default ProfileJudges