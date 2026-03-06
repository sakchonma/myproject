
import BetChooseModel from "../models/betChooseTeam"
import BetTourModel from "../models/betTournament"
import ProfileModel from "../models/profile"

import {
  IBetTournamentChoose,
  IBetTournamentList,
  IBetReward,
  IBetDetail,
} from "../types/betTournament"
import {
  getUserTournamentClaimableReward
} from "../helpers/contract/betTournament"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listBetTour = async (data: IBetTournamentList) => {
  try {

    let page = 0
    const sort = JSON.parse('{"' + data.sort + '":-1}')
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await BetTourModel.countDocuments({})

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result: any = await BetTourModel
      .find({})
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .select({
        descriptionVideo: 0,
        titleVideo: 0,
        urlVideo: 0,
        createdAt: 0,
        updatedAt: 0
      })
      .populate({
        path: 'team',
        select: 'name isWin'
      })
    let resultData = []
    for (let index = 0; index < result.length; index++) {
      resultData.push({
        ...result[index]._doc,
        startAt: (new Date(result[index].startAt)).getTime(),
        endAt: (new Date(result[index].endAt)).getTime(),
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

const chooseTeam = async (data: IBetTournamentChoose) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const betTourData = await BetTourModel.findOne({
      _id: data.betTournamentId,
      active: true
    })
    if (!betTourData) {
      throw `betTournamentId is not found`
    }
    const dateTime = new Date().getTime()
    if (new Date(betTourData.startAt).getTime() < dateTime) {
      throw `tournamentId is ended yet`
    }
    const indexTeam = betTourData.team.findIndex((item) =>
      item._id.toString() == data.teamId.toString()
    )
    if (indexTeam === -1) {
      throw `teamId invalid`
    }

    const dataResult: any = new BetChooseModel({
      betTournament: data.betTournamentId,
      address: data.address,
      profile: profileData._id,
      team: data.teamId,
      amount: data.amount,
      isWin: null,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    const idChoose = await dataResult.save()
    const resultBetUser: any = idChoose ? await BetChooseModel.aggregate([
      {
        $match: {
          profile: ObjectId(profileData._id.toString()),
          betTournament: ObjectId(data.betTournamentId.toString()),
          team: ObjectId(data.teamId.toString()),
        }
      },
      {
        $group:
        {
          _id: {
            betTournament: "$betTournament",
            team: "$team",
          },
          sumCountBetAmount: { $sum: "$amount" },
        }
      }, {
        $project: {
          "_id": 0,
          "team": "$_id.team",
          "sumCountBetAmount": "$sumCountBetAmount"
        }
      }
    ]) : []
    return {
      data: resultBetUser.length ? resultBetUser[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listRewardBet = async (data: IBetReward) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const resultData = await BetChooseModel.aggregate([
      {
        $match: {
          profile: ObjectId(profileData._id),
          isWin: true
        }
      },
      {
        $group:
        {
          _id: {
            betTournament: "$betTournament",
            team: "$team"
          },
          totalTermBet: { $sum: 1 },
          sumCountBetAmount: { $sum: "$amount" },
        }
      }, {
        $project: {
          "_id": 0,
          "betTournament": "$_id.betTournament",
          "team": "$_id.team",
          "totalTermBet": "$totalTermBet",
          "sumCountBetAmount": "$sumCountBetAmount",
        }
      }
    ])
    //get reward smartcontract
    return {
      data: resultData
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailBetTour = async (data: IBetDetail) => {
  try {

    const result = await BetTourModel
      .findOne({
        _id: data.betTournamentId
      })
      .select({
        createdAt: 0,
        updatedAt: 0
      })
      .populate({
        path: 'team',
        select: 'name isWin'
      })
    if (!result) {
      throw `betTournamentId is not found`
    }
    const resultBetAll: any = await BetChooseModel.aggregate([
      {
        $match: {
          betTournament: ObjectId(result._id),
        }
      },
      {
        $group:
        {
          _id: "$profile",
          count: { $sum: 1 },
          sumCountBetAmount: { $sum: "$amount" },
        }
      },
      {
        $group:
        {
          _id: "",
          count: { $sum: 1 },
          sumCountBetAmount: { $sum: "$sumCountBetAmount" },
        }
      },
    ])
    const profileData = await ProfileModel.findOne({ address: data.address })
    const resultBetUser: any = profileData ? await BetChooseModel.aggregate([
      {
        $match: {
          profile: ObjectId(profileData._id),
          betTournament: ObjectId(result._id),
        }
      },
      {
        $group:
        {
          _id: {
            betTournament: "$betTournament",
            team: "$team",
          },
          isWin: { $first: "$isWin" },
          sumCountBetAmount: { $sum: "$amount" },
        }
      }, {
        $project: {
          "_id": 0,
          "team": "$_id.team",
          "sumCountBetAmount": "$sumCountBetAmount",
          "isWin": "$isWin"
        }
      }
    ]) : []
    let claimAmount: any
    if (resultBetUser.length) {
      claimAmount = data.address ? await getUserTournamentClaimableReward(
        data.betTournamentId.toString(),
        data.address.toString()
      ) : 0
    }
    const returnResult = {
      ...result._doc,
      totalBetAll: resultBetAll.length ? {
        totalPlayer: resultBetAll[0].count,
        totalPrize: resultBetAll[0].sumCountBetAmount,
      } : {
        totalPrize: 0,
        totalPlayer: 0,
      },
      totalBetUser: resultBetUser.length ? resultBetUser : [],
      claimAmount: +claimAmount,
      isClaim: +claimAmount > 0 ? true : false,
      startAt: (new Date(result.startAt)).getTime(),
      endAt: (new Date(result.endAt)).getTime(),
    }
    return {
      data: returnResult,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}


export {
  chooseTeam,
  listBetTour,
  listRewardBet,
  detailBetTour,
}