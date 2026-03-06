import mongoose from "mongoose"

const { Schema } = mongoose

const TournametBetChooseSchema = new Schema({
  address: String,
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  tournament: {
    type: Schema.Types.ObjectId,
    ref: 'TournamentDetail'
  },
  stage: {
    type: Schema.Types.ObjectId,
    ref: 'TournamentStage'
  },
  participant: {
    type: Schema.Types.ObjectId,
    ref: 'tournamentParticipant'
  },
  amount: Number,
  isWin: {
    type: Boolean,
    default: null,
  },
  isWithdraw: {
    type: Boolean,
    default: false,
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

const TournametBetChoose = mongoose.model('TournametBetChoose', TournametBetChooseSchema)
export default TournametBetChoose