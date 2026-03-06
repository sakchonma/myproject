import mongoose from "mongoose"
const { Schema } = mongoose

const TournamentScoreSchema = new Schema({
  sumPoint: {
    type: Number,
    default: 0
  },
  countLose: {
    type: Number,
    default: 0
  },
  countWin: {
    type: Number,
    default: 0
  },
  countDraw: {
    type: Number,
    default: 0
  },
  round: {
    type: Number,
    default: 0
  },
  participantId: {
    type: Schema.Types.ObjectId,
    ref: 'TournamentParticipant'
  },
  tournamentId: {
    type: Schema.Types.ObjectId,
    ref: 'TournamentDetail'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
})

const TournamentScore = mongoose.model('TournamentScore', TournamentScoreSchema)
const getObjectId = () => new mongoose.Types.ObjectId()

export {
  getObjectId,
  TournamentScore
}