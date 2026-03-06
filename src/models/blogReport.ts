import mongoose from "mongoose"
const { Schema } = mongoose

const BlogReportSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  blog: {
    type: Schema.Types.ObjectId,
    ref: 'Blog'
  },
  reportMessage: {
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

const BlogReport = mongoose.model('BlogReport', BlogReportSchema)
export default BlogReport
