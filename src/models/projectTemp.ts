import mongoose from "mongoose"
import {
  TAGS,
  ONCHAIN,
  SOCIALTYPE,
  STATUSAPPROVE,
  EXCHANGETYPE,
  POSITIONTYPE,
  FROMFEATURE,
} from "../consts/project"
const { Schema } = mongoose

const ProjectTempSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  project: {
    type: Schema.Types.ObjectId,
    ref: 'Project'
  },
  name: String,
  nameToken: String,//NAKA,UPO  
  description: String,
  addressToken: String,
  icon: String,
  whitePaper: String,
  onePager: String,
  tokenomics: String,
  position: {
    type: String,
    default: POSITIONTYPE[0],
    enum: POSITIONTYPE,
  },
  verifyOwnerProject: String,
  verifyCodeOwnerProject: {
    type: Schema.Types.ObjectId,
    ref: 'ProfileVerifyCode'
  },
  supply: {
    type: Number,
    default: 0,
  },
  maxSupply: {
    type: Number,
    default: 0,
  },
  totalSupply: {
    type: Number,
    default: 0,
  },
  exchange: [{
    symbol: String,//NAKA
    tradingPair: String,//USDT
    name: String,
    status: {
      type: String,
      default: EXCHANGETYPE[0],
      enum: EXCHANGETYPE,
    }
  }],
  onChain: {
    type: String,
    default: ONCHAIN[0]
  },
  onChainId: {
    type: Schema.Types.ObjectId,
    ref: 'Chain'
  },
  tags: [{
    type: String,
    default: TAGS[0],
    enum: TAGS,
  }],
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
  },
  startDate: {
    type: Date,
    default: 0
  },
  statusApprove: {
    type: String,
    default: STATUSAPPROVE[0],
    enum: STATUSAPPROVE,
  },
  headerImg: String,
  thumbnail: String,
  statusProject: {
    type: String,
    // enum: STATUSPROJECT,
  },
  isFreeToPlay: {
    type: Boolean,
    default: false,
  },
  idCoinmarketcap: {
    type: Number,
    default: null
  },
  otherPlatform: {
    type: Array,
    default: []
  },
  fromFeature: {
    type: String,
    default: null,
    enum: FROMFEATURE,
  },
  fromId: {
    type: Schema.Types.ObjectId
  },
  icoTemp: {
    type: Schema.Types.ObjectId,
    ref: 'IcoTemp'
  },
})

const ProjectTemp = mongoose.model('ProjectTemp', ProjectTempSchema)
export default ProjectTemp