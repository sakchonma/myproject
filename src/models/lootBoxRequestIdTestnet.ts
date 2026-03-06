import { boolean } from "joi"
import mongoose from "mongoose"
const { Schema } = mongoose

const LootBoxRequestIdTestnetSchema = new Schema({
  requestId: {
    type: String,
    default: null
  },
  lootBoxKeyOpen: {
    type: Schema.Types.ObjectId,
    ref: 'LootBoxKeyOpenTestnet'
  },
  lootBoxItem: {
    type: Schema.Types.ObjectId,
    ref: 'LootBoxItemTestnet'
  },
  isUse: {
    type: boolean,
    default: true
  },
  address: {
    type: String,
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

const LootBoxRequestIdTestnet = mongoose.model('LootBoxRequestIdTestnet', LootBoxRequestIdTestnetSchema)
export default LootBoxRequestIdTestnet
