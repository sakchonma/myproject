import mongoose from "mongoose"
const { Schema } = mongoose

const IcoViewSchema = new Schema({
  ico: {
    type: Schema.Types.ObjectId,
    ref: 'Ico'
  },
  ipAddress: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})

const IcoView = mongoose.model('IcoView', IcoViewSchema)
export default IcoView