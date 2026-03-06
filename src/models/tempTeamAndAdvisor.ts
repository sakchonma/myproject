import mongoose from "mongoose"
import {
  STATUSAPPROVE
} from "../consts/project"
import {
  SOCIALTYPE,
} from "../consts/teamAndAdvisor"
const { Schema } = mongoose

const TempTeamAndAdvisorSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  projectTemp: {
    type: Schema.Types.ObjectId,
    ref: 'ProjectTemp'
  },
  teamAndAdvisor: {
    type: Schema.Types.ObjectId,
    ref: 'TeamAndAdvisor'
  },
  wantDelete: {
    type: Boolean,
    default: false
  },
  index: {
    type: Number,
    default: 0
  },
  name: String,
  profileImg: String,
  position: String,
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

const TempTeamAndAdvisor = mongoose.model('TempTeamAndAdvisor', TempTeamAndAdvisorSchema)
export default TempTeamAndAdvisor