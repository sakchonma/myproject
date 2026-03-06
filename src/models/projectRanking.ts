import mongoose from "mongoose"
const { Schema } = mongoose

const ProjectRankingSchema = new Schema({
  reportDate: {
    type: Date,
    default: 0
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  product: {
    type: Number,
    default: 0
  },
  marketing: {
    type: Number,
    default: 0
  },
  official: {
    type: Number,
    default: 0
  },
  vote: {
    type: Number,
    default: 0
  },
  totalPoint: {
    type: Number,
    default: 0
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

const ProjectRanking = mongoose.model('ProjectRanking', ProjectRankingSchema)
export default ProjectRanking