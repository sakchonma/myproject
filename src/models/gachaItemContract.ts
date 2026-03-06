import mongoose from "mongoose"
const { Schema } = mongoose

const GachaItemContractSchema = new Schema({
  addressItem: String,
  tokenId: {
    type: String,
    default: null
  },
  amount: {
    type: String,
    default: null
  },
  amountSc: {
    type: String,
    default: null
  },
  nftType: {
    type: String,
    default: null
  },
  addressOwner: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  active: {
    type: Boolean,
    default: true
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

const GachaItemContract = mongoose.model('GachaItemContract', GachaItemContractSchema)
export default GachaItemContract