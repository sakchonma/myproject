import CryptoJS from "crypto-js"
import TournamentParticipantModel from '../models/tournamentParticipant'
import FeatureModel from "../models/feature"
import OpenApiKeyModel from "../models/openApiKey"

const DecryptedApiKey = async (key: string) => {
  // Decrypted hash key
  const decrypted = CryptoJS.AES.decrypt(
    decodeURIComponent(key.toString()), process.env.HASH_KEY_CLAIM,
    {
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    }
  )
  const strDecrypted: string = decrypted.toString(CryptoJS.enc.Utf8)
  return strDecrypted
}

const DecryptedTournament = async (key: string) => {
  // Decrypted hash key
  const decrypted = CryptoJS.AES.decrypt(
    decodeURIComponent(key.toString()), process.env.HASH_KEY_TOURNAMENT,
    {
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    }
  )
  const strDecrypted: string = decrypted.toString(CryptoJS.enc.Utf8)
  return strDecrypted
}

const mapParticipantScore = async (arrayScore: any, tournamentId: string) => {
  let returnParticipantScore = []
  for (let index = 0; index < arrayScore.length; index++) {
    const findParticipant = await TournamentParticipantModel.findOne({ address: arrayScore[index].address, tournamentId: tournamentId })
    returnParticipantScore.push({
      participantId: findParticipant._id.toString(),
      point: arrayScore[index].score,
      address: arrayScore[index].address
    })
  }
  return returnParticipantScore
}

const checkOpenApiKeyExists = async (userId: any, feature: string) => {
  const foundFeature = await FeatureModel.findOne({
    name: feature
  }).select({ _id: 1 }).lean()

  const foundOpenApiKeyDetail = await OpenApiKeyModel.findOne({
    profile: userId,
    feature: foundFeature ? foundFeature._id : null
  }).lean()

  if (foundOpenApiKeyDetail) {
    return true
  }
  return false
}

export {
  DecryptedApiKey,
  DecryptedTournament,
  mapParticipantScore,
  checkOpenApiKeyExists
}