import mongoose from "mongoose"
const { Schema } = mongoose

const ProjectFollowSchema = new Schema({
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  follow: [{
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

const ProjectFollow = mongoose.model('ProjectFollow', ProjectFollowSchema)
export default ProjectFollow