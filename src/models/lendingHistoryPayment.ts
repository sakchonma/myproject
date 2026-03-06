import mongoose from "mongoose"
const { Schema } = mongoose

const LendingHistoryPaymentSchema = new Schema({
  agreementId: {
    type: Schema.Types.ObjectId,
    ref: 'LendingAgreement'
  },
  interest: {
    type: String,
    default: null
  },
  txHash: {
    type: String,
    default: null
  },
  status: {
    type: String,
    default: null
  },
  paidInstallment: {
    type: Number,
    default: 0
  },
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

const LendingHistoryPayment = mongoose.model('LendingHistoryPayment', LendingHistoryPaymentSchema)
export default LendingHistoryPayment