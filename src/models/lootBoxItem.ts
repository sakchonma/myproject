import mongoose from "mongoose"
const { Schema } = mongoose

const LootBoxItemSchema = new Schema({
  lootBox: {
    type: Schema.Types.ObjectId,
    ref: 'LootBox'
  },
  name: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: null
  },
  image: {
    type: String,
    default: null
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  key: {
    type: String,
    default: null
  },
  type: {
    type: String,
    default: null
  },
  probability: {
    type: Number,
    default: null
  },
  itemId: {
    type: String,
    default: null
  },
  itemAddress: {
    type: String,
    default: null
  },
  metadata: {
    type: Object,
    default: null
  },
  color: {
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

const LootBoxItem = mongoose.model('LootBoxItem', LootBoxItemSchema)
export default LootBoxItem
