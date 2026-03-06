import mongoose from "mongoose"
const { Schema } = mongoose
import {
  IS_SC_STATUS
} from "../consts/gacha"

const GachaSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  contractGachaId: {
    type: Number,
    default: null
  },
  items: [{ type: Schema.Types.ObjectId, ref: 'GachaItemSet' }],
  gachaName: String,
  description: String,
  bannerImg: String,
  thumbnail: String,
  active: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    default: null
  },
  price: {
    type: Number,
    default: 0
  },
  chain: {
    type: Schema.Types.ObjectId,
    ref: 'Chain'
  },
  currency: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin'
  },
  isDelete: {
    type: Boolean,
    default: false
  },
  txHash: {
    type: String,
    default: null
  },
  isScCreate: {
    type: String,
    default: IS_SC_STATUS[3],
    enum: IS_SC_STATUS,
  },
  soldCount: {
    type: Number,
    default: 0
  },
  isPriceLower: {
    type: Boolean,
    default: false
  },
  isUnsupportedToken: {
    type: Boolean,
    default: false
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

const Gacha = mongoose.model('Gacha', GachaSchema)
export default Gacha