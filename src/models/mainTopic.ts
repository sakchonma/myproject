import mongoose from "mongoose"
const { Schema } = mongoose

const MainTopicSchema = new Schema({
  document: {
    type: Schema.Types.ObjectId,
    ref: 'Document'
  },
  index: {
    type: Number,
    default: null
  },
  name: {
    type: String,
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

const MainTopic = mongoose.model('MainTopic', MainTopicSchema)
export default MainTopic
