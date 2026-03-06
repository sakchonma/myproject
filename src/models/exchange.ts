import mongoose from "mongoose"
const { Schema } = mongoose

const ExchangeSchema = new Schema({
  name: String,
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

const Exchange = mongoose.model('Exchange', ExchangeSchema)
export default Exchange