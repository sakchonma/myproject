import mongoose from "mongoose"
import {
  SOCIALTYPE,
  STATUSAPPROVE
} from "../consts/teamAndAdvisor"
const { Schema } = mongoose

const IcoTempTeamAndAdvisorSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  icoTemp: {
    type: Schema.Types.ObjectId,
    ref: 'IcoTemp'
  },
  icoTeamAndAdvisor: {
    type: Schema.Types.ObjectId,
    ref: 'IcoTeamAndAdvisor'
  },
  index: {
    type: Number,
    default: 0
  },
  name: String,
  profileImg: String,
  position: String,
  wantDelete: {
    type: Boolean,
    default: false
  },
  statusApprove: {
    type: String,
    default: STATUSAPPROVE[0],
    enum: STATUSAPPROVE,
  },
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

const IcoTempTeamAndAdvisor = mongoose.model('IcoTempTeamAndAdvisor', IcoTempTeamAndAdvisorSchema)
export default IcoTempTeamAndAdvisor
