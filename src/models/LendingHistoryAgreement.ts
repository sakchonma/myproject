import mongoose from "mongoose"
const { Schema } = mongoose

const LendingHistoryAgreementSchema = new Schema({
  agreementId: {
    type: Schema.Types.ObjectId,
    ref: 'LendingAgreement'
  },
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event'
  },
  status: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
})

const LendingHistoryAgreement = mongoose.model('LendingHistoryAgreement', LendingHistoryAgreementSchema)
export default LendingHistoryAgreement