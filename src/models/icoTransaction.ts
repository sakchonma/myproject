import mongoose from "mongoose"
const { Schema } = mongoose

const IcoTransactionSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  ico: {
    type: Schema.Types.ObjectId,
    ref: 'Ico'
  },
  amount: String,
  amountUSD: Number,
  active: {
    type: Boolean,
    default: true,
  },
  isRefund: {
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

const IcoTransaction = mongoose.model('IcoTransaction', IcoTransactionSchema)
export default IcoTransaction
