import mongoose from "mongoose"
const { Schema } = mongoose

const TournamentParticipantSchema = new Schema({
  userInGame: String,
  nameInGame: String,
  address: String,
  profile: {
    type: Schema.Types.ObjectId,
    ref: 'Profile'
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
  },
  isVerify: {
    type: Boolean,
    default: false
  },
})

const TournamentParticipant = mongoose.model('TournamentParticipant', TournamentParticipantSchema)
export default TournamentParticipant