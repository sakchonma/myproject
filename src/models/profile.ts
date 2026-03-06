import mongoose from "mongoose"
import {
  ROLE
} from "../consts/profile"
const { Schema } = mongoose


const ProfileSchema = new Schema({
  address: String,
  name: String,
  password: String,
  tokenAuth: String,
  image: String,
  ipAddress: String,
  email: String,
  profileVerifyCode: {
    type: Schema.Types.ObjectId,
    ref: 'ProfileVerifyCode'
  },
  profileJudges: {
    type: Schema.Types.ObjectId,
    ref: 'ProfileJudges'
  },
  role: {
    type: String,
    default: ROLE[0],
    enum: ROLE,
  },
  level: {
    type: Number,
    default: 1
  },
  isVerify: {
    type: Boolean,
    default: true
  },
  isVerifyJudges: {
    type: Boolean,
    default: false
  },
  status: {
    type: Number,
    default: 0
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
  apiKey: String,
  discord: {
    type: String,
    default: null
  },
  telegram: {
    type: String,
    default: null
  },
  marketplaceBanner: {
    type: String,
    default: null
  },
  marketplaceDescription: {
    type: String,
    default: null
  },
  isRegistered: {
    type: Boolean,
    default: false
  },
  lootboxBanner: {
    type: String,
    default: null
  },
  lootboxDescription: {
    type: String,
    default: null
  },
  withinOrganization: [{
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  }],
})

const Profile = mongoose.model('Profile', ProfileSchema)
export default Profile