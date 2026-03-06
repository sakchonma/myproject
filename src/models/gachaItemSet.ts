import mongoose from "mongoose"
const { Schema } = mongoose
import {
  IS_SC_STATUS
} from "../consts/gacha"

const GachaItemSetSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  gacha: {
    type: Schema.Types.ObjectId,
    ref: 'Gacha'
  },
  title: {
    type: String,
    default: null
  },
  items: [{ type: Schema.Types.ObjectId, ref: 'GachaItem' }],
  index: {
    type: Number,
    default: 0
  },
  claimStatus: {
    type: Boolean,
    default: false
  },
  claimBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile',
    default: null
  },
  active: {
    type: Boolean,
    default: true
  },
  requestId: {
    type: String,
    default: null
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
  itemsId: {
    type: Number,
    default: null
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

const GachaItemSet = mongoose.model('GachaItemSet', GachaItemSetSchema)
export default GachaItemSet