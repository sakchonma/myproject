import { boolean } from "joi"
import mongoose from "mongoose"
import {
  TYPE_GAME,
  TYPE_REGISTER,
} from "../consts/tournament"
const { Schema } = mongoose

const TournamentDetailSchema = new Schema({
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  nameTournament: String,
  description: String,
  nameGame: String,
  bannerImg: String,
  typeGame: {
    type: String,
    default: TYPE_GAME[0],
    enum: TYPE_GAME,
  },
  typeRegister: {
    type: String,
    default: TYPE_REGISTER[0],
    enum: TYPE_REGISTER,
  },
  reward: [{
    index: {
      type: Number,
      default: 0,
    },
    amount: {
      type: Number,
      default: 0,
    }
  }],
  urlRegister: String,
  hashKeyRegister: String,
  tournamentFee: Number,
  thumbnail: String,
  startTimeTournament: {
    type: Date,
    default: 0
  },
  limitParticipant: {
    type: Number,
    default: 100
  },
  isBet: {
    type: Boolean,
    default: false
  },
  isStart: {
    type: Boolean,
    default: false
  },
  isEnd: {
    type: Boolean,
    default: false
  },
  isPayReward: {
    type: Boolean,
    default: false
  },
  active: {
    type: Boolean,
    default: true
  },
  startTimeForRegister: {
    type: Date,
    default: 0
  },
  isRequireVerifiedEmail: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  maxRound: Number,
  currentRound: {
    type: Number,
    default: 0
  },
  apiKey: {
    type: String,
    default: null
  },
  linkArray: [{
    name: {
      type: String,
      default: null,
    },
    link: {
      type: String,
      default: null,
    }
  }],
  isCreateBetSuccess: {
    type: Boolean,
    default: true
  },
  contractBetting: {
    type: String,
    default: null,
  },
  contractTournament: {
    type: String,
    default: null,
  },
  rewardTokenAddress: {
    type: String,
    default: null,
  },
  rewardTokenSymbol: {
    type: String,
    default: null,
  }
})
const getObjectId = () => new mongoose.Types.ObjectId()
const TournamentDetail = mongoose.model('TournamentDetail', TournamentDetailSchema)

export {
  getObjectId,
  TournamentDetail
}