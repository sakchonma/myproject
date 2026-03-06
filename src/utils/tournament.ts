import {
  TYPE_GAME,
  TYPE_REGISTER,
  SORTLISTTYPE
} from "../consts/tournament"
import tournamentParticipantModel from '../models/tournamentParticipant'
import {
  TournamentDetail as tournamentDetailModel,
} from '../models/tournamentDetail'
import { redisClient, promisify } from "../helpers/redisClient"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId


export const checkTypeGame = async (typeGame: String) => {
  if (!typeGame) {
    return true
  }
  let indexTypeGame = 0
  if (typeGame) {
    indexTypeGame = TYPE_GAME.findIndex((type: any) => {
      return type.toString() === typeGame.toString()
    })
    if (indexTypeGame < 0) {
      return false
    }
  }
  return true
}

export const checkTypeRegister = async (typeRegister: String) => {
  if (!typeRegister) {
    return true
  }
  let indexTypeRegister = 0
  if (typeRegister) {
    indexTypeRegister = TYPE_REGISTER.findIndex((type: any) => {
      return type.toString() === typeRegister.toString()
    })
    if (indexTypeRegister < 0) {
      return false
    }
  }
  return true
}

export const checkSortListTour = async (sortList: String) => {
  if (!sortList) {
    return true
  }
  let indexsortList = 0
  if (sortList) {
    indexsortList = SORTLISTTYPE.findIndex((sortFind: any) => {
      return sortFind.toString() === sortList.toString()
    })
    if (indexsortList < 0) {
      return false
    }
  }
  return true
}

export const participantJoiTounament = (profile: string) => {
  return [
    {
      $match: {
        profile: ObjectId(profile),
      }
    },
    {
      $group: {
        _id: {
          tournamentId: "$tournamentId"
        },
        count: { $sum: 1 }
      }
    },
    {
      $project:
      {
        "_id": 0,
        "tournamentId": "$_id.tournamentId",
        "count": 1
      }
    }
  ]
}

export const setTournamentList = async (data?: any) => {
  if (!data) {
    return []
  }
  let tournament = []
  for (let index = 0; index < data.length; index++) {

    const count: number = await tournamentParticipantModel.countDocuments({
      tournamentId: data[index]._id
    })
    let isMax = false
    let totalParticipant = 0
    if (count) {
      isMax = count == data[index].limitParticipant ? true : false
      totalParticipant = count
    }
    tournament.push({
      _id: data[index]._id,
      typeGame: data[index].typeGame,
      bannerImg: data[index].bannerImg,
      startTimeTournament: (new Date(data[index].startTimeTournament).getTime()),
      limitParticipant: data[index].limitParticipant,
      isStart: data[index].isStart,
      isEnd: data[index].isEnd,
      isPayReward: data[index].isPayReward,
      active: data[index].active,
      isRequireVerifiedEmail: data[index].isRequireVerifiedEmail,
      startTimeForRegister: (new Date(data[index].startTimeForRegister).getTime()),
      nameTournament: data[index].nameTournament,
      nameGame: data[index].nameGame,
      thumbnail: data[index].thumbnail,
      totalParticipant: totalParticipant,
      isMax: isMax,
      profile: data[index].profile
    })
  }
  return tournament
}

export const setReturnUpdate = async (data?: any, address?: string) => {
  if (!data) {
    return null
  }
  return {
    ...data,
    startTimeTournament: new Date(data.startTimeTournament).getTime(),
    startTimeForRegister: new Date(data.startTimeForRegister).getTime(),
    createdAt: new Date(data.createdAt).getTime(),
    updatedAt: new Date(data.updatedAt).getTime(),
    isMax: data.totalParticipant < data.limitParticipant ? false : true,
    profile: {
      _id: data.profile._id,
      address: address
    }
  }
}
export const setReturnTimeForDetail = async (data?: any) => {
  if (!data) {
    return null
  }
  return {
    ...data,
    startTimeTournament: new Date(data.startTimeTournament).getTime(),
    startTimeForRegister: new Date(data.startTimeForRegister).getTime(),
    createdAt: new Date(data.createdAt).getTime(),
    updatedAt: new Date(data.updatedAt).getTime(),
    isMax: data.totalParticipant < data.limitParticipant ? false : true,
    profile: {
      _id: data.profile._id,
      address: data.profile.address,
      name: data.profile.name,
      image: data.profile.image,
      discord: data.profile.discord ? data.profile.discord : "",
      telegram: data.profile.telegram ? data.profile.telegram : "",
    }
  }

}

export const setReturnListParticipant = async (data?: any) => {
  if (!data) {
    return []
  }
  let participant = []
  for (let index = 0; index < data.length; index++) {
    participant.push({
      _id: data[index]._id,
      userInGame: data[index].userInGame,
      nameInGame: data[index].nameInGame,
      address: data[index].address,
      createdAt: (new Date(data[index].createdAt).getTime()),
      isVerify: data[index].isVerify,
      city: data[index].profilelocation.length > 0 ? data[index].profilelocation[0].city : "",
      countryCode: data[index].profilelocation.length > 0 ? data[index].profilelocation[0].countryCode : "",
      countryName: data[index].profilelocation.length > 0 ? data[index].profilelocation[0].countryName : "",
      countryFlagEmoji: data[index].profilelocation.length > 0 ? data[index].profilelocation[0].countryFlagEmoji : "",
      profile: {
        _id: data[index].profile._id,
        address: data[index].profile.address,
        name: data[index].profile.name,
        image: data[index].profile.image,
        discord: data[index].profile.discord ? data[index].profile.discord : "",
        telegram: data[index].profile.telegram ? data[index].profile.telegram : "",
      }
    })
  }
  return participant
}

export const setReturnForOpenApi = async (data?: any) => {
  if (!data) {
    return null
  }

  let stage = []
  for (let index = 0; index < data.stage.length; index++) {
    let arrayMatch = []
    for (let j = 0; j < data.stage[index].arrayMatch.length; j++) {
      let participantId = []
      for (let k = 0; k < data.stage[index].arrayMatch[j].participantId.length; k++) {
        participantId.push({
          address: data.stage[index].arrayMatch[j].participantId[k].address,
          userInGame: data.stage[index].arrayMatch[j].participantId[k].userInGame,
          nameInGame: data.stage[index].arrayMatch[j].participantId[k].nameInGame,
          isVerify: data.stage[index].arrayMatch[j].participantId[k].isVerify,
        })
      }
      arrayMatch.push({
        point: data.stage[index].arrayMatch[j].point,
        isDraw: data.stage[index].arrayMatch[j].isDraw,
        backStageId: data.stage[index].arrayMatch[j].backStageId,
        backMatch: data.stage[index].arrayMatch[j].backMatch,
        stage: data.stage[index].arrayMatch[j].stage,
        match: data.stage[index].arrayMatch[j].match,
        participantId: participantId,
      })
    }
    stage.push({
      stage: data.stage[index].stage,
      arrayMatch: arrayMatch
    })
  }
  let table = []
  for (let index = 0; index < data.table.length; index++) {
    table.push({
      sumPoint: data.table[index].sumPoint,
      totalRound: data.table[index].totalRound,
      participantId: {
        address: data.table[index].participantId.address,
        email: data.table[index].participantId.email,
        userInGame: data.table[index].participantId.userInGame,
        nameInGame: data.table[index].participantId.nameInGame,
      }
    })
  }
  return {
    stage: stage,
    table: table
  }
}

export const getListTournamentRadis = async (
  nameRadis: string,
) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisResult = await getAsync(nameRadis)
    if (redisResult === null) {
      const response = await getListTournament()
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(nameRadis, 60, JSON.stringify(response))

        return response;
      } else {
        throw `getListTournamentRadis error`
      }
    }
    return JSON.parse(redisResult)
  } catch (error) {
    throw error
  }
}

export const getListTournament = async () => {
  return {
    data: await tournamentDetailModel.aggregate([
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "as": "profileData"
        },
      },
      {
        $lookup: {
          from: 'tournamentparticipants',
          localField: '_id',
          foreignField: 'tournamentId',
          as: 'participants'
        }
      },
      {
        $addFields: {
          isMax: { $eq: [{ $size: "$participants" }, "$limitParticipant"] }
        }
      },
      {
        $project: {
          _id: 1,
          nameTournament: 1,
          nameGame: 1,
          typeGame: 1,
          startTimeForRegister: { $toLong: "$startTimeForRegister" },
          isRequireVerifiedEmail: 1,
          isStart: 1,
          isPayReward: 1,
          isEnd: 1,
          limitParticipant: 1,
          thumbnail: 1,
          startTimeTournament: { $toLong: "$startTimeTournament" },
          bannerImg: 1,
          active: 1,
          profile: {
            $cond: {
              if: { "$eq": [{ "$size": "$profileData" }, 0] },
              then: null,
              else: {
                "_id": { "$arrayElemAt": ["$profileData._id", 0] },
                "role": { "$arrayElemAt": ["$profileData.role", 0] },
                "address": { "$arrayElemAt": ["$profileData.address", 0] },
                "name": { "$arrayElemAt": ["$profileData.name", 0] },
                "image": { "$arrayElemAt": ["$profileData.image", 0] }
              }
            }
          },
          totalParticipants: { $size: "$participants" },
          isMax: 1,
          createdAt: { $toLong: "$createdAt" },
        }
      }
    ])
  }
}



