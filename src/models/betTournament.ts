import mongoose from "mongoose"

const { Schema } = mongoose

const BetTournamentSchema = new Schema({
  image: String,
  imageToken: String,
  round: String,
  competition: String,
  description: String,
  descriptionVideo: String,
  titleVideo: String,
  nameTournament: String,
  urlVideo: String,
  team: [{
    type: Schema.Types.ObjectId,
    ref: 'BetTeam'
  }],
  startAt: {
    type: Date,
    default: Date.now
  },
  endAt: {
    type: Date,
    default: Date.now
  },
  active: {
    type: Boolean,
    default: true,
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

const BetTournament = mongoose.model('BetTournament', BetTournamentSchema)
export default BetTournament