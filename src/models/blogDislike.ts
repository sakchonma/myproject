import mongoose from "mongoose"
const { Schema } = mongoose

const BlogDislikeSchema = new Schema({
  profile: [{
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  }],
  blog: {
    type: Schema.Types.ObjectId,
    ref: 'Blog'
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

const BlogDislike = mongoose.model('BlogDislike', BlogDislikeSchema)
export default BlogDislike