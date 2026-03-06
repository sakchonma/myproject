import mongoose from "mongoose"

const { Schema } = mongoose

const BetTeamSchema = new Schema({
  betTournament: {
    type: Schema.Types.ObjectId,
    ref: 'BetTournament'
  },
  name: String,
  isWin: {
    type: Boolean,
    default: null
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

const BetTeam = mongoose.model('BetTeam', BetTeamSchema)
export default BetTeam