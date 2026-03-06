import mongoose from "mongoose"
const { Schema } = mongoose

const ArticleSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  tempArticle: {
    type: Schema.Types.ObjectId,
    ref: 'TempArticle'
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  index: {
    type: Number,
    default: 0
  },
  imageUrl: String,
  title: String,
  detail: String,
  link: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  startDate: {
    type: Date,
    default: 0
  }
})

const Article = mongoose.model('Article', ArticleSchema)
export default Article