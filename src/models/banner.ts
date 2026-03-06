import mongoose from "mongoose"
// consts type banner
import {
  TYPEBANNER,
  ENUM_STATUS_APPROVE
} from '../consts/banner'

const { Schema } = mongoose

const BannerSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  statusApprove: {
    type: String,
    enum : ENUM_STATUS_APPROVE,
    default: 'Writing'
  },
  title: String,
  address: String,
  index: {
    type: Number,
    default: 0
  },
  wantDelete: {
    type: Boolean,
    default: false
  },
  active: {
    type: Boolean,
    default: false,
  },
  imageUrl: String,
  size: String,
  linkUrl: String,
  type: {
    type: String,
    enum: TYPEBANNER,
  },
  activeAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  endAt: {
    type: Date,
    default: null
  },
  startAt: {
    type: Date,
    default: null
  }
})

const Banner = mongoose.model('Banner', BannerSchema)

export default Banner