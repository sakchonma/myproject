import mongoose from "mongoose"
const { Schema } = mongoose

const ContentSchema = new Schema({
  topic: {
    type: Schema.Types.ObjectId,
    ref: 'Topic'
  },
  content: {
    type: Object,
    default: {}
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

const Content = mongoose.model('Content', ContentSchema)
export default Content
