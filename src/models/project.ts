import mongoose from "mongoose"
import {
  TAGS,
  ONCHAIN,
  SOCIALTYPE,
  STATUSPROJECT
} from "../consts/project"
const { Schema } = mongoose

const ProjectSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  name: String,
  nameToken: String,//NAKA,UPO
  addressToken: String,
  description: String,
  icon: String,
  whitePaper: String,
  onePager: String,
  tokenomics: String,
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
    symbol: String,//NAKA-USDT,SHIBUSDT,SHIBBUSD
    tradingPair: String,
    name: String
  }],
  onChain: {
    type: String,
    default: ONCHAIN[0]
  },
  onChainId: {
    type: Schema.Types.ObjectId,
    ref: 'Chain'
  },
  view: {
    type: Number,
    default: 0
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
  rating: {
    type: Number,
    default: 0
  },
  countVoting: {
    type: Number,
    default: 0
  },
  totalVote: {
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
  },
  startDate: {
    type: Date,
    default: 0
  },
  active: {
    type: Boolean,
    default: true,
  },
  headerImg: String,
  thumbnail: String,
  change24: {
    type: String,
    default: 0
  },
  change24Percent: {
    type: String,
    default: 0
  },
  marketCap: {
    type: String,
    default: 0
  },
  price: {
    type: String,
    default: 0
  },
  priceBTC: {
    type: String,
    default: 0
  },
  volValue: {
    type: String,
    default: 0
  },
  statusProject: {
    type: String,
    // enum: STATUSPROJECT,
  },
  isFreeToPlay: {
    type: Boolean,
    default: false
  },
  isOwnerTokenAddress: {
    type: Boolean,
    default: false
  },
  isOwnerAdressKyc: {
    type: Boolean,
    default: false
  },
  updatedBy: {
    type: String,
    default: null
  },
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'Profile',
    default: null
  },
  hasChange24Percent: {
    type: Boolean,
    default: false
  },
  updatedAtGoogleKeyword: {
    type: Date,
    default: 0
  },
  updatedAtTwitter: {
    type: Date,
    default: 0
  }
})

const Project = mongoose.model('Project', ProjectSchema)
export default Project