import mongoose from "mongoose"
const { Schema } = mongoose

const LootBoxItemTestnetSchema = new Schema({
  lootBox: {
    type: Schema.Types.ObjectId,
    ref: 'LootBoxTestnet'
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
  address: {
    type: String,
    default: null
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  type: {
    type: String,
    default: null
  },
  probability: {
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

const LootBoxItemTestnet = mongoose.model('LootBoxItemTestnet', LootBoxItemTestnetSchema)
export default LootBoxItemTestnet
