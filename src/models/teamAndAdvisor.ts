import mongoose from "mongoose"
import {
  SOCIALTYPE,
} from "../consts/teamAndAdvisor"
const { Schema } = mongoose

const TeamAndAdvisorSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  tempTeamAndAdvisor: {
    type: Schema.Types.ObjectId,
    ref: 'TempTeamAndAdvisor'
  },
  index: {
    type: Number,
    default: 0
  },
  name: String,
  profileImg: String,
  position: String,
  contacts: [{
    socialType: {
      type: String,
      default: SOCIALTYPE[0],
      enum: SOCIALTYPE,
    },
    url: String,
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

const TeamAndAdvisor = mongoose.model('TeamAndAdvisor', TeamAndAdvisorSchema)
export default TeamAndAdvisor