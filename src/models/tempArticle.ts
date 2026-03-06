import mongoose from "mongoose"
import {
  STATUSAPPROVE
} from "../consts/project"
const { Schema } = mongoose

const TempArticleSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  projectTemp: {
    type: Schema.Types.ObjectId,
    ref: 'ProjectTemp'
  },
  article: {
    type: Schema.Types.ObjectId,
    ref: 'Article'
  },
  wantDelete: {
    type: Boolean,
    default: false
  },
  index: {
    type: Number,
    default: 0
  },
  imageUrl: String,
  title: String,
  detail: String,
  link: String,
  statusApprove: {
    type: String,
    default: STATUSAPPROVE[0],
    enum: STATUSAPPROVE,
  },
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

const TempArticle = mongoose.model('TempArticle', TempArticleSchema)
export default TempArticle