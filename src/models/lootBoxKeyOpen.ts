import mongoose from "mongoose"
const { Schema } = mongoose

const LootBoxKeyOpenSchema = new Schema({
  lootBox: {
    type: Schema.Types.ObjectId,
    ref: 'LootBox'
  },
  amountKey: {
    type: Number,
    default: 0
  },
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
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

const LootBoxKeyOpen = mongoose.model('LootBoxKeyOpen', LootBoxKeyOpenSchema)
export default LootBoxKeyOpen
