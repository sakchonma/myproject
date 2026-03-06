import BetChooseModel from "../../models/betChooseTeam"
import BetTeamModel from "../../models/betTeam"
import BetTourModel from "../../models/betTournament"
import {
  createBettingTournament,
  getTournamentInfo,
  setTournamentWinner
} from "../../helpers/contract/betTournament"
import {
  IBetTournamentCreate,
  IBetTournamentUpdate,
  IBetTournamentList,
  IBetTeamWin,
  IBetUpdateStatus,
  IQueryActiveList
} from "../../types/betTournament"
import {validateBetting, validateBettingError} from "../../helpers/validateFunctionError"

const createBetTour = async (data: IBetTournamentCreate) => {
  try {
    let arrayIdTeam: any = []
    let arrayIdTeamContract: Array<string> = []
    const dateTime = new Date().getTime()
    for (let index = 0; index < data.team.length; index++) {
      const dataResult: any = new BetTeamModel({
        name: data.team[index].name,
        createdAt: dateTime,
        updatedAt: dateTime,
      })
      const idTeam = await dataResult.save()
      arrayIdTeam.push({
        _id: idTeam._id
      })
      arrayIdTeamContract.push(idTeam._id.toString())
    }
    const currentTime = new Date().getTime()
    if (data.startAt < currentTime) {
      throw 'The start time must be more than the current time.'
    }
    if (data.startAt >= data.endAt) {
      throw 'The start time must be less than the end time.'
    }
    const resultBetTour: any = new BetTourModel({
      nameTournament: data.nameTournament,
      urlVideo: data.urlVideo,
      team: arrayIdTeam,
      startAt: data.startAt,
      endAt: data.endAt,
      image: data.image,
      imageToken: data.imageToken,
      round: data.round,
      competition: data.competition,
      description: data.description,
      descriptionVideo: data.descriptionVideo,
      titleVideo: data.titleVideo,
      createdAt: currentTime,
      updatedAt: currentTime
    })
    await resultBetTour.save()
    for (let index = 0; index < arrayIdTeam.length; index++) {
      await BetTeamModel.findOneAndUpdate({
        _id: arrayIdTeam[index]._id,
      }, {
        betTournament: resultBetTour._id,
        updatedAt: currentTime,
      })
    }
    //connect smartcontract
    if (process.env.BETTING_ADDRESS) {
      const createBetContract: any = await createBettingTournament(
        resultBetTour._id.toString(),
        ((new Date(data.startAt)).getTime()) / 1000,
        arrayIdTeamContract
      )
      if (createBetContract) {
        if (createBetContract.status !== true) {
          await BetTourModel.deleteOne({ _id: resultBetTour._id })
          await BetTeamModel.deleteMany({ betTournament: resultBetTour._id })
          await validateBettingError(createBetContract.message, "BettingV2")
        }
      } else {
        await BetTourModel.deleteOne({ _id: resultBetTour._id })
        await BetTeamModel.deleteMany({ betTournament: resultBetTour._id })
        throw `Smart contract ERROR!`
      }
    }

    const resultData = await BetTourModel.findOne({
      _id: resultBetTour._id
    }).select({
      createdAt: 0,
      updatedAt: 0
    }).populate({
      path: 'team',
      select: 'name'
    })
    return {
      data: resultData
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateBetTour = async (data: IBetTournamentUpdate) => {
  try {
    const betTourData = await BetTourModel.findOne({
      _id: data.betTournamentId,
    })
    if (!betTourData) {
      throw `betTournamentId is not found`
    }
    for (let index = 0; index < data.team.length; index++) {
      const indexTeam = betTourData.team.findIndex((item) =>
        item._id.toString() == data.team[index]._id.toString()
      )
      if (indexTeam === -1) {
        throw `teamId invalid`
      }
    }

    const dateTime = new Date().getTime()
    let arrayIdTeam = []
    for (let index = 0; index < data.team.length; index++) {
      const dataResult: any = await BetTeamModel.findOneAndUpdate({
        _id: data.team[index]._id,
      }, {
        name: data.team[index].name,
        updateAt: dateTime,
      }, {
        returnOriginal: false
      })
      arrayIdTeam.push({
        _id: dataResult._id,
      })
    }
    const resultBetTour: any = await BetTourModel.findOneAndUpdate({
      _id: data.betTournamentId
    }, {
      nameTournament: data.nameTournament,
      urlVideo: data.urlVideo,
      team: arrayIdTeam,
      startAt: data.startAt,
      endAt: data.endAt,
      image: data.image,
      imageToken: data.imageToken,
      round: data.round,
      competition: data.competition,
      description: data.description,
      descriptionVideo: data.descriptionVideo,
      titleVideo: data.titleVideo,
      updateAt: dateTime,
    }, {
      returnOriginal: false
    }).select({
      createdAt: 0,
      updatedAt: 0
    }).populate({
      path: 'team',
      select: 'name'
    })
    return {
      data: resultBetTour
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listBetTour = async (data: IBetTournamentList) => {
  try {

    let page = 0
    const sort = JSON.parse('{"' + data.sort + '":-1}')
    let query: IQueryActiveList = {}
    if (
      data &&
      data.page
    ) {
      page = data.page
    }
    if (data && data.active != null) query.active = data.active;
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await BetTourModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await BetTourModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .select({
        createdAt: 0,
        updatedAt: 0
      })
      .populate({
        path: 'team',
        select: 'name'
      })

    let tournamentInfo
    let remainingReward
    let resultData = []
    for (let index = 0; index < result.length; index++) {
      tournamentInfo = await getTournamentInfo(result[index]._id.toString())
      remainingReward = tournamentInfo.tournamentBetAmount - tournamentInfo.tournamentClaimAmount
      resultData.push({
        ...result[index]._doc,
        startAt: (new Date(result[index].startAt)).getTime(),
        endAt: (new Date(result[index].endAt)).getTime(),
        remainingReward: remainingReward ?
          +(+remainingReward / Math.pow(10, 18)).toFixed(4) : 0,
        tournamentBetAmount: tournamentInfo ?
          +(+tournamentInfo.tournamentBetAmount / Math.pow(10, 18)).toFixed(4) : 0,
        tournamentClaimAmount: tournamentInfo ?
          +(+tournamentInfo.tournamentClaimAmount / Math.pow(10, 18)).toFixed(4) : 0,
      })
    }
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? resultData : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const setTeamWin = async (data: IBetTeamWin) => {
  try {
    const betTourData = await BetTourModel.findOne({
      _id: data.betTournamentId,
    })
    if (!betTourData) {
      throw `betTournamentId is not found`
    }
    const indexTeam = betTourData.team.findIndex((item) =>
      item._id.toString() == data.teamId.toString()
    )
    if (indexTeam === -1) {
      throw `teamId invalid`
    }
    //set teamwin smartcontract
    if (process.env.BETTING_ADDRESS) {
      const setToWin: any = await setTournamentWinner(
        data.betTournamentId.toString(),
        data.teamId.toString()
      )
      if (setToWin) {
        if (setToWin.status !== true) {
          await validateBettingError(setToWin.message, "BettingV2")
        }
      } else {
        throw `Smart contract ERROR!`
      }
    }
    const dateTime = new Date().getTime()
    const dataResultWin: any = await BetChooseModel.updateMany({
      betTournament: data.betTournamentId,
      team: data.teamId,
    }, {
      isWin: true,
      updateAt: dateTime,
    }, {
      returnOriginal: false
    })
    const dataResultLose: any = await BetChooseModel.updateMany({
      betTournament: data.betTournamentId,
      team: {
        $ne: data.teamId,
      }
    }, {
      isWin: false,
      updateAt: dateTime,
    }, {
      returnOriginal: false
    })
    await BetTeamModel.updateMany({
      betTournament: data.betTournamentId,
      _id: data.teamId,
    }, {
      isWin: true,
      updateAt: dateTime,
    })
    await BetTeamModel.updateMany({
      betTournament: data.betTournamentId,
      _id: {
        $ne: data.teamId,
      }
    }, {
      isWin: false,
      updateAt: dateTime,
    })
    await BetTourModel.findOneAndUpdate({
      _id: data.betTournamentId,
    }, {
      endAt: dateTime,
      active: false,
      updatedAt: dateTime,
    })

    return {
      data: {
        userWin: dataResultWin.n,
        userLose: dataResultLose.n,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateStatusBetTournament = async (data: IBetUpdateStatus) => {
  try {
    const {
      betTournamentId,
      active
    } = data
    const betTournamentData = await BetTourModel.findById(betTournamentId)
    if (!betTournamentData) {
      throw `Cannot update active status!!`
    }

    await BetTourModel.findOneAndUpdate({
      _id: betTournamentId
    }, {
      active: active,
      updatedAt: new Date().getTime(),
    }, {
      returnOriginal: false
    })
    return {
      data: {
        active: active
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  setTeamWin,
  createBetTour,
  updateBetTour,
  listBetTour,
  updateStatusBetTournament
}