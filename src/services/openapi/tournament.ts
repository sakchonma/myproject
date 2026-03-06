import { TournamentDetail } from "../../models/tournamentDetail";
import TournamentParticipantModel from '../../models/tournamentParticipant'
import { TournamentStage } from '../../models/tournamentStage'
import { setReturnForOpenApi } from "../../utils/tournament"
import { getStageALL } from "../../helpers/genStageTournament"
import {
  DecryptedTournament,
  mapParticipantScore
} from "../../helpers/openapi"
import { TYPE_GAME } from "../../consts/tournament";
import {
  setScoreSingleElimination,
  setScoreDoubleElimination,
  setPointsScored,
  setFreeForAllForOpenApi,
  setLeaderBoard
} from "../../helpers/setPointTournament";
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const tournamentDetail = async (data: any) => {
  try {
    // Decrypted hash key
    const tournamentId = await DecryptedTournament(data.apiKey.toString())
    if (!ObjectId.isValid(tournamentId.toString())) {
      throw `apiKey invalid`
    }

    // Find TournamentDetail Information
    const result = await TournamentDetail
      .findOne({
        _id: tournamentId
      })
      .select({
        nameTournament: 1,
        description: 1,
        nameGame: 1,
        typeGame: 1,
        typeRegister: 1,
        urlRegister: 1,
        startTimeForRegister: 1,
        isRequireVerifiedEmail: 1,
        createdAt: 1,
        updatedAt: 1,
        reward: 1,
        isStart: 1,
        isPayReward: 1,
        limitParticipant: 1,
        isEnd: 1,
        active: 1,
        thumbnail: 1,
        startTimeTournament: 1,
        bannerImg: 1,
        maxRound: 1,
        currentRound: 1,
        apiKey: 1
      })
      .populate({
        path: 'profile',
        select: 'address image name'
      }).lean()

    if (!result) {
      throw `apiKey invalid`
    }

    const stage = await getStageALL(tournamentId.toString(), Number(data.round))

    if (result.typeGame == TYPE_GAME[3] && !Array.isArray(stage.stage)) {
      stage.stage = [stage.stage]
    }

    return {
      data: await setReturnForOpenApi({ ...stage }),
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listParticipant = async (data: any) => {
  try {
    // Decrypted hash key
    const tournamentId = await DecryptedTournament(data.apiKey.toString())
    if (!ObjectId.isValid(tournamentId.toString())) {
      throw `apiKey invalid`
    }
    const checkTournament = await TournamentDetail.findOne({ _id: tournamentId })
    if (!checkTournament) {
      throw `apiKey invalid`
    }

    let query: any = {}

    if (
      tournamentId
    ) {
      query.tournamentId = tournamentId
    }

    const result = await TournamentParticipantModel
      .find(query)
      .select({
        _id: 0,
        userInGame: 1,
        nameInGame: 1,
        address: 1,
        isVerify: 1
      }).populate({
        path: 'profile',
        select: 'name image address discord telegram'
      }).lean()

    return {
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteParticipant = async (data: any) => {
  try {
    // Decrypted hash key
    const tournamentId = await DecryptedTournament(data.apiKey)
    if (!ObjectId.isValid(tournamentId.toString())) {
      throw `apiKey invalid`
    }

    const dataDetailTour = await TournamentDetail.findOne({
      _id: tournamentId,
    })
    if (!dataDetailTour) {
      throw `apiKey invalid`
    }
    if (dataDetailTour.isStart) {
      throw `cannot is delete , tournament is start`
    }
    await TournamentParticipantModel.deleteOne({
      tournamentId: tournamentId,
      address: data.address
    })

    return {
      data: {
        address: data.address,
        isDelete: true,
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const confirmParticipant = async (data: any) => {
  try {
    // Decrypted hash key
    const tournamentId = await DecryptedTournament(data.apiKey)
    if (!ObjectId.isValid(tournamentId.toString())) {
      throw `apiKey invalid`
    }
    const checkTournament = await TournamentDetail.findOne({ _id: tournamentId })
    if (!checkTournament) {
      throw `apiKey invalid`
    }
    let dataReturn = []
    for (let index = 0; index < data.addressArray.length; index++) {
      let result = await TournamentParticipantModel.findOneAndUpdate({
        tournamentId: tournamentId,
        address: data.addressArray[index].address
      }, {
        isVerify: data.addressArray[index].isVerify
      }, { new: true })

      if (result) {
        dataReturn.push({
          address: result.address,
          isVerify: result.isVerify
        })
      } else {
        dataReturn.push({
          address: data.addressArray[index].address,
          note: `Update fail can't find address`
        })
      }
    }

    return {
      data: {
        dataReturn
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const setScoreFreeForAll = async (data: any) => {
  try {

    // Decrypted hash key
    const tournamentId = await DecryptedTournament(data.apiKey)
    if (!ObjectId.isValid(tournamentId.toString())) {
      throw `apiKey invalid`
    }
    const checkTournament = await TournamentDetail.findOne({ _id: tournamentId })
    if (!checkTournament) {
      throw `apiKey invalid`
    }

    // Find tournament detail by tournamentId
    const dataDetailTour = await TournamentDetail.findOne({
      _id: tournamentId
    }).populate({
      path: 'profile',
      select: 'address'
    })

    // Check tournament isStart
    if (!dataDetailTour.isStart) {
      throw `Tournament is not started yet`
    }
    // Check type LeaderBoard require round
    if (dataDetailTour.typeGame == TYPE_GAME[4] && !data.round) {
      throw `round is required`
    }

    // Map score with participantId { participantId: XXX, point: 10, address: XYZ }
    let scoreToSend = await mapParticipantScore(data.arrayScore, tournamentId)
    let dataToSetScore: any = {}
    let arrayParticipant = []
    for (let index = 0; index < scoreToSend.length; index++) {
      arrayParticipant.push(ObjectId(scoreToSend[index].participantId))
    }
    // Find stage detail by tournamentId and pair of participantId
    const stageDetail = await TournamentStage.findOne({
      tournamentId: tournamentId,
      participantId: arrayParticipant
    })

    // Check type ["SingleElimination", "SingleElimination3rd", "PointsScored"] check stageId by participantId
    if ((dataDetailTour.typeGame != TYPE_GAME[3] && dataDetailTour.typeGame != TYPE_GAME[4]) && !stageDetail) {
      throw `Cannot find participant's match`
    }

    // Prepare variable that use to set score
    const findStageByTourId = await TournamentStage.findOne({ tournamentId: tournamentId })
    dataToSetScore.tournamentId = tournamentId
    dataToSetScore.stageId = dataDetailTour.typeGame == TYPE_GAME[4] ? null : dataDetailTour.typeGame == TYPE_GAME[3] ? findStageByTourId._id : stageDetail._id
    dataToSetScore.score = scoreToSend
    dataToSetScore.round = data.round ? data.round : 0
    dataToSetScore.isBet = dataDetailTour.isBet

    // Set score by type of tournament
    let checkSetScore = false
    switch (dataDetailTour.typeGame) {
      case TYPE_GAME[0]:
        checkSetScore = await setScoreSingleElimination(dataToSetScore, dataDetailTour.profile.address, dataDetailTour.isBet, dataDetailTour.contractBetting)
        break;
      case TYPE_GAME[1]:
        checkSetScore = await setScoreDoubleElimination(dataToSetScore, dataDetailTour.profile.address, dataDetailTour.isBet, dataDetailTour.contractBetting)
        break;
      case TYPE_GAME[2]:
        checkSetScore = await setPointsScored(dataToSetScore, dataDetailTour.profile.address, dataDetailTour.isBet, dataDetailTour.contractBetting)
        break;
      case TYPE_GAME[3]:
        checkSetScore = await setFreeForAllForOpenApi(dataToSetScore, dataDetailTour.profile.address, dataDetailTour.isBet)
        break;
      case TYPE_GAME[4]:
        checkSetScore = await setLeaderBoard(dataToSetScore)
        break;
    }
    if (!checkSetScore) {
      throw `Set score fail`
    }

    return {
      data: scoreToSend
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  tournamentDetail,
  listParticipant,
  deleteParticipant,
  confirmParticipant,
  setScoreFreeForAll
}