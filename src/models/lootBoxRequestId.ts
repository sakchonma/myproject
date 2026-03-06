import { boolean } from "joi"
import mongoose from "mongoose"
const { Schema } = mongoose

const LootBoxRequestIdSchema = new Schema({
  requestId: {
    type: String,
    default: null
  },
  lootBoxKeyOpen: {
    type: Schema.Types.ObjectId,
    ref: 'LootBoxKeyOpen'
  },
  lootBoxItem: [{
    type: Schema.Types.ObjectId,
    ref: 'LootBoxItem'
  }],
  lootBox: {
    type: Schema.Types.ObjectId,
    ref: 'LootBox'
  },
  isUse: {
    type: Boolean,
    default: false
  },
  address: {
    type: String,
    default: null
  },
  amount: {
    type: Number,
    default: 0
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

const LootBoxRequestId = mongoose.model('LootBoxRequestId', LootBoxRequestIdSchema)
export default LootBoxRequestId
