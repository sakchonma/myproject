import mongoose from "mongoose"
const { Schema } = mongoose

const ProjectLikeSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  like: [{
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})

const ProjectLike = mongoose.model('ProjectLike', ProjectLikeSchema)
export default ProjectLike