import mongoose from "mongoose"
const { Schema } = mongoose

const BlogHistorySchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  blogTemp: {
    type: Schema.Types.ObjectId,
    ref: 'BlogTemp'
  },
  blog: {
    type: Schema.Types.ObjectId,
    ref: 'Blog'
  },
  action: String,
  text: String,
  status: String,
  event: String,
  blogComment: {
    type: Schema.Types.ObjectId,
    ref: 'BlogComment'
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

const BlogHistory = mongoose.model('BlogHistory', BlogHistorySchema)
export default BlogHistory