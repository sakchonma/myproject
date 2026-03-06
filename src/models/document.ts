import mongoose from "mongoose"
const { Schema } = mongoose

const DocumentSchema = new Schema({
  name: {
    type: String,
    default: null
  },
  feature: {
    type: Schema.Types.ObjectId,
    ref: 'Feature'
  },
  index: {
    type: Number,
    default: null
  },
  active: {
    type: Boolean,
    default: false,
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

const Document = mongoose.model('Document', DocumentSchema)
export default Document
