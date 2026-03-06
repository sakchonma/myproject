import mongoose from "mongoose"
import {
  SOCIALTYPE,
} from "../consts/teamAndAdvisor"
const { Schema } = mongoose

const IcoTeamAndAdvisorSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  ico: {
    type: Schema.Types.ObjectId,
    ref: 'Ico'
  },
  icoTempTeamAndAdvisor: {
    type: Schema.Types.ObjectId,
    ref: 'IcoTempTeamAndAdvisor'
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

const IcoTeamAndAdvisor = mongoose.model('IcoTeamAndAdvisor', IcoTeamAndAdvisorSchema)
export default IcoTeamAndAdvisor
