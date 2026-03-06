import mongoose from "mongoose"
const { Schema } = mongoose

const LootBoxSchema = new Schema({
  name: {
    type: String,
    default: null
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  description: {
    type: String,
    default: null
  },
  image: {
    type: String,
    default: null
  },
  boxId: {
    type: String,
    default: null
  },
  error: {
    type: String,
    default: null
  },
  txHash: {
    type: String,
    default: null
  },
  scStatus: {
    type: String,
    default: null
  },
  category: {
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

const LootBox = mongoose.model('LootBox', LootBoxSchema)
export default LootBox
