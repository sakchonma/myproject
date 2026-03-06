import mongoose from "mongoose"
const { Schema } = mongoose

const TournamentStageSchema = new Schema({
  round: String,
  stage: String,
  match: Number,
  point: [{
    type: Number,
  }],
  isWinParticipantId: {
    type: Schema.Types.ObjectId,
    ref: 'TournamentParticipant'
  },
  isDraw: {
    type: Boolean,
    default: false,
  },
  isStart: {
    type: Boolean,
    default: false,
  },
  participantId: [{
    type: Schema.Types.ObjectId,
    ref: 'TournamentParticipant'
  }],
  backStageId: [{
    type: Schema.Types.ObjectId,
    ref: 'TournamentStage'
  }],
  backMatch: [{
    type: Number,
  }],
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

const TournamentStage = mongoose.model('TournamentStage', TournamentStageSchema)
const getObjectId = () => new mongoose.Types.ObjectId()

export {
  getObjectId,
  TournamentStage
}