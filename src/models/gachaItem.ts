import mongoose from "mongoose"
const { Schema } = mongoose
import {
  IS_SC_STATUS
} from "../consts/gacha"

const GachaItemSchema = new Schema({
  // Contract structure
  itemAddress: String,
  itemTokenId: {
    type: String,
    default: null
  },
  itemAmount: {
    type: Number,
    default: 0
  },
  nftType: String,

  // Additional structure
  image: {
    type: String,
    default: null
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  gacha: {
    type: Schema.Types.ObjectId,
    ref: 'Gacha'
  },
  index: {
    type: Number,
    default: 0
  },
  active: {
    type: Boolean,
    default: true
  },
  description: {
    type: String,
    default: null
  },
  external_url: {
    type: String,
    default: null
  },
  name: {
    type: String,
    default: null
  },
  attributes: {
    type: Array,
    default: []
  },
  txHashAdd: {
    type: String,
    default: null
  },
  txHashRemove: {
    type: String,
    default: null
  },
  isScAdd: {
    type: String,
    default: IS_SC_STATUS[3],
    enum: IS_SC_STATUS,
  },
  isScRemove: {
    type: String,
    default: IS_SC_STATUS[3],
    enum: IS_SC_STATUS,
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

const GachaItem = mongoose.model('GachaItem', GachaItemSchema)
export default GachaItem