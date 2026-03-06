import mongoose from "mongoose"
import {
  STATUSAPPROVE
} from "../consts/project"
const { Schema } = mongoose

const TempRoadmapSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  projectTemp: {
    type: Schema.Types.ObjectId,
    ref: 'ProjectTemp'
  },
  roadmap: {
    type: Schema.Types.ObjectId,
    ref: 'Roadmap'
  },
  wantDelete: {
    type: Boolean,
    default: false
  },
  header: String,
  title: String,
  description: String,
  index: {
    type: Number,
    default: 0
  },
  isSuccess: {
    type: Boolean,
    default: false
  },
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
  },

})

const TempRoadmap = mongoose.model('TempRoadmap', TempRoadmapSchema)
export default TempRoadmap