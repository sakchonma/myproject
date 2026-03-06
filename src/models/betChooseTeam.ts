import mongoose from "mongoose"

const { Schema } = mongoose

const BetChooseTeamSchema = new Schema({
  address: String,
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
  },
  betTournament: {
    type: Schema.Types.ObjectId,
    ref: 'BetTournament'
  },
  team: {
    type: Schema.Types.ObjectId,
    ref: 'BetTeam'
  },
  amount: Number,
  isWin: {
    type: Boolean,
    default: null,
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

const betChooseTeam = mongoose.model('betChooseTeam', BetChooseTeamSchema)
export default betChooseTeam