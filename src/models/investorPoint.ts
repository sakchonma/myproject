import mongoose from "mongoose"
const { Schema } = mongoose

const InverstorPointSchema = new Schema({
  investor: {
    type: Schema.Types.ObjectId,
    ref: 'InvestorInfo'
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  point: {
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

const InverstorPoint = mongoose.model('InverstorPoint', InverstorPointSchema)
export default InverstorPoint