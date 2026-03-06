import mongoose from "mongoose"
const { Schema } = mongoose

const RoadmapSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  tempRoadmap: {
    type: Schema.Types.ObjectId,
    ref: 'TempRoadmap'
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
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

const Roadmap = mongoose.model('Roadmap', RoadmapSchema)
export default Roadmap