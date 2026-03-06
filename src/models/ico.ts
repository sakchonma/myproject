import mongoose from "mongoose"
import {
  TAGS,
  ONCHAIN,
  SOCIALTYPE,
} from "../consts/project"

const { Schema } = mongoose

const IcoSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  icoTemp: {
    type: Schema.Types.ObjectId,
    ref: 'IcoTemp'
  },
  icon: String,
  headerImg: String,
  thumbnail: String,
  nameIco: String,
  nameTokenIco: String,
  addressTokenIco: String,
  symbol: String,
  whitePaper: String,
  onePager: String,
  tokenomics: String,
  fundraiseGoal: { //totalBuyingLimit
    type: Number,
    default: 0
  },
  rate: {
    type: Number,
    default: 0
  },
  limitBuyingPerUser: { //_buyingLimit
    type: Number,
    default: 0
  },
  view: {
    type: Number,
    default: 0
  },
  onChain: {
    type: String,
    default: ''
  },
  chainId: {
    type: Number,
  },
  icoAddress: {
    type: String,
    default: null
  },
  isSubscript: {
    type: Boolean,
    default: false
  },
  tags: [{
    type: String,
    default: TAGS[0],
    enum: TAGS,
  }],
  saleEnd: { //_endDate
    type: Date,
    default: 0
  },
  saleStart: { //_startDate
    type: Date,
    default: 0
  },
  roundPaid: [{
    interval: Date,
    portion: Number
  }],
  active: {
    type: Boolean,
    default: true,
  },
  descriptionMutiple: [{
    nameDescription: String,
    description: String,
  }],
  contacts: [{
    socialType: {
      type: String,
      default: SOCIALTYPE[0],
      enum: SOCIALTYPE,
    },
    url: String,
  }],
  addressTokenStableCoin: {
    type: String
  },
  symbolStableCoin: {
    type: String,
    default: null,
  },
  isSwapToken: {
    type: Boolean,
    default: false
  },
  isPublish: {
    type: Boolean,
    default: false
  },
  stableCoin: {
    type: Schema.Types.ObjectId,
    ref: 'StableCoin',
    default: ''
  },
  onChainId: {
    type: Schema.Types.ObjectId,
    ref: 'Chain',
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
})

const Ico = mongoose.model('Ico', IcoSchema)
export default Ico