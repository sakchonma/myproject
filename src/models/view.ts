import mongoose from "mongoose"
const { Schema } = mongoose

const ViewSchema = new Schema({
  event: {
    type: Schema.Types.ObjectId,
    ref: 'Event',
    default: null
  },
  purchaseOrder: {
    type: Schema.Types.ObjectId,
    ref: 'MarketPlacePurchaseOrder',
    default: null
  },
  count: {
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

const View = mongoose.model('View', ViewSchema)
export default View
