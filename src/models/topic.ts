import mongoose from "mongoose"
const { Schema } = mongoose

const TopicSchema = new Schema({
  mainTopic: {
    type: Schema.Types.ObjectId,
    ref: 'MainTopic'
  },
  type: {
    type: String,
    default: null
  },
  title: {
    type: String,
    default: null
  },
  description: {
    type: String,
    default: null
  },
  method: {
    type: String,
    default: null
  },
  subTopic: [{
    type: Schema.Types.ObjectId,
    ref: 'Topic',
    default: []
  }],
  index: {
    type: Number,
    default: null
  },
  active: {
    type: Boolean,
    default: false,
  },
  ref: {
    type: String,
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

const Topic = mongoose.model('Topic', TopicSchema)
export default Topic
