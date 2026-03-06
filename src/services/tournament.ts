import {
  ICreateTournament,
  IUpdateTournament,
  IOwnerTourList,
  IQueryOwnerTour,
  IDetailTournament,
  IAddParticipant,
  IDeleteParticipant,
  IStartParticipant,
  ISetPointStage,
  IBetTourChoose,
  IListTournamentReward,
  ISetCurrentRound,
  IQueryParticipant,
  ICheckRegister,
  IQueryTable,
  IListTablePointsScored
} from "../types/tournament"
import {
  closeBettingTournament,
} from '../helpers/contract/betTournamentV2'
import {
  TournamentDetail as tournamentDetailModel,
  getObjectId,
} from '../models/tournamentDetail'
import {
  TournamentStage as tournamentStageModel,
  TournamentStage as TournamentStageModel,
} from '../models/tournamentStage'
import {
  TournamentScore as TournamentScoreModel,
} from '../models/tournamentScore'
import TourBetChooseModel from "../models/tournametBetChoose"
import tournamentParticipantModel from '../models/tournamentParticipant'
import {
  TYPE_REGISTER,
  FEE_TOURNAMENT,
  BET_FEE_TOURNAMENT,
  CONTRACT_BETTING,
  CONTRACT_TOURNAMENT,
  REWARD_TOKEN_ADDRESS,
  REWARD_TOKEN_SYMBOL,
  NAME_TOURNAMENT
} from "../consts/tournament"
import ProfileModel from "../models/profile"
import CryptoJS from "crypto-js"
import {
  checkTypeGame,
  checkTypeRegister,
  checkSortListTour,
  setTournamentList,
  setReturnUpdate,
  setReturnTimeForDetail,
  setReturnListParticipant,
  getListTournamentRadis
} from "../utils/tournament"
import {
  findMaxRound,
  genStage,
  getStageALL,
  getTeamWinner,
  payTokenTournament,
  tablePointsScored
} from "../helpers/genStageTournament"
import {
  setPointStage,
  setCloseBet,
  setbetWin
} from "../helpers/setPointTournament"
import {
  TYPE_GAME,
  SORTLISTTYPE
} from '../consts/tournament'
import { checkPageLimit } from "../helpers/validateFunction"
import {
  validateTournamentError,
  validateBettingError
} from '../helpers/validateFunctionError'
import {
  createTournament as createTournamentContract,
  cancleTournamentContract,
} from '../helpers/contract/tournamentServiceV2'
import { prepareQuery } from "../helpers/query"
import mongoose, { Schema, Types } from "mongoose"
import PageModel from "../models/page"
import SeoMetaTagModel from "../models/seoMetaTag"
const ObjectId = mongoose.Types.ObjectId

const createTournament = async (data: ICreateTournament) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (!profileData) {
      throw `Profile is not found`
    }
    if (!await checkTypeGame(data.typeGame)) {
      throw `typeGame is wrong`
    }
    if (!await checkTypeRegister(data.typeRegister)) {
      throw `typeRegister is wrong`
    }
    if (data.typeGame == TYPE_GAME[0]) {
      if (data.reward.length != 1) {
        throw `reward is wrong,SingleElimination have one reward `
      } else {
        if (data.reward[0].index != 1) {
          throw `reward is wrong,SingleElimination index error `
        }
      }
    }
    if (data.typeGame == TYPE_GAME[1]) {
      if (data.reward.length != 3) {
        throw `reward is wrong,SingleElimination3rd have three reward `
      }
    }

    const _id = getObjectId()
    const hashKeyRegister = encodeURIComponent(await CryptoJS.AES.encrypt(_id.toString(), process.env.HASH_KEY_TOURNAMENT)).toString()
    const urlRegister = process.env.UPO_URL ?
      process.env.UPO_URL + "registertournament/" + _id + "/" + hashKeyRegister :
      "http://localhost:4000" + "/registertournament/" + _id + "/" + hashKeyRegister

    let sumReward = 0
    let arrayContract = []
    data.reward.sort(function (a, b) {
      return a.index - b.index;
    })
    for (let index = 0; index < data.reward.length; index++) {
      sumReward += data.reward[index].amount
      arrayContract.push(data.reward[index].amount)
    }
    const tournamentFee = data.isBet ? ((BET_FEE_TOURNAMENT * sumReward) / 100) : ((FEE_TOURNAMENT * sumReward) / 100)

    const rewardTokenAddress = data.rewardTokenAddress ? data.rewardTokenAddress : REWARD_TOKEN_ADDRESS
    const rewardTokenSymbol = data.rewardTokenSymbol ? data.rewardTokenSymbol : REWARD_TOKEN_SYMBOL

    // smart contract
    if (process.env.TOURNAMENT_V2_ADDRESS !== '') {
      const createTournamentResult: any = await createTournamentContract(
        _id.toString(),
        data.address,
        rewardTokenAddress,
        arrayContract,
        tournamentFee,
        CONTRACT_TOURNAMENT
      )
      if (createTournamentResult) {
        if (createTournamentResult.status !== true) {
          await validateTournamentError(createTournamentResult.message, CONTRACT_TOURNAMENT)
        }
      } else {
        throw `Smart contract ERROR!!`
      }
    }
    const saveTournament = new tournamentDetailModel({
      _id: _id,
      profile: profileData._id,
      nameTournament: data.nameTournament,
      description: data.description,
      nameGame: data.nameGame,
      typeGame: data.typeGame,
      typeRegister: data.typeRegister,
      urlRegister: urlRegister,
      hashKeyRegister: hashKeyRegister,
      tournamentFee: tournamentFee,
      startTimeForRegister: data.startTimeForRegister,
      reward: data.reward,
      isRequireVerifiedEmail: data.isRequireVerifiedEmail,
      limitParticipant: data.limitParticipant,
      thumbnail: data.thumbnail,
      startTimeTournament: data.startTimeTournament,
      bannerImg: data.bannerImg,
      isBet: data.isBet,
      createdAt: dateTime,
      updatedAt: dateTime,
      maxRound: data.maxRound,
      currentRound: data.typeGame == TYPE_GAME[4] ? 1 : 0,
      linkArray: data.linkArray,
      contractBetting: CONTRACT_BETTING,
      contractTournament: CONTRACT_TOURNAMENT,
      rewardTokenAddress: rewardTokenAddress,
      rewardTokenSymbol: rewardTokenSymbol,
    })
    const savedData = await saveTournament.save()
    const apiKey = encodeURIComponent(CryptoJS.AES.encrypt(`${savedData._id}`, process.env.HASH_KEY_TOURNAMENT)).toString()
    const updatedData = await tournamentDetailModel.findByIdAndUpdate({
      _id: savedData._id
    }, {
      apiKey: apiKey
    }, { new: true })

    // save seo meta tag
    const seo = new SeoMetaTagModel({
      titleTag: data.nameTournament,
      metaDescription: data.description,
      keyword: data.nameGame + ', ' + data.typeGame + ', ' + data.nameTournament,
      metaRobots: 'index',
      createdAt: dateTime,
      updatedAt: dateTime
    })
    const seoSave = await seo.save()
    profileData.name = profileData.name.toLowerCase()
    data.nameTournament = data.nameTournament.toLowerCase()
    // save seo page
    const page = new PageModel({
      seoMetaTag: seoSave._id,
      name: NAME_TOURNAMENT + '_' + _id.toString() + '_' + data.nameTournament + '-' + profileData.name,
      url: '/' + NAME_TOURNAMENT + '/' + _id.toString() + '/' + data.nameTournament + '-' + profileData.name,
      type: 'auto',
      active: true,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await page.save()

    return {
      data: updatedData
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateTournament = async (data: IUpdateTournament) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }
    if (!await checkTypeRegister(data.typeRegister)) {
      throw `typeRegister is wrong`
    }
    const dataDetailTour = await tournamentDetailModel.findOne({
      _id: data.tournamentId,
      profile: profileData._id,
      active: true
    })

    if (!dataDetailTour) {
      throw `Can't find tournament`
    }
    if (dataDetailTour.isStart) {
      throw `cannot is update , tournament is start`
    }
    const dateTime = new Date().getTime()
    const updateTournament = await tournamentDetailModel.findOneAndUpdate({
      _id: data.tournamentId
    }, {
      nameTournament: data.nameTournament,
      description: data.description,
      nameGame: data.nameGame,
      typeRegister: data.typeRegister,
      startTimeForRegister: data.startTimeForRegister,
      isRequireVerifiedEmail: data.isRequireVerifiedEmail,
      limitParticipant: data.limitParticipant ? data.limitParticipant : dataDetailTour.limitParticipant,
      thumbnail: data.thumbnail,
      startTimeTournament: data.startTimeTournament,
      bannerImg: data.bannerImg,
      maxRound: data.maxRound ? data.maxRound : dataDetailTour.maxRound,
      updatedAt: dateTime,
      linkArray: data.linkArray ? data.linkArray : dataDetailTour.linkArray
    }, {
      returnOriginal: false
    }).lean()

    profileData.name = profileData.name.toLowerCase()
    data.nameTournament = data.nameTournament.toLowerCase()
    // update seo meta tag
    const pageData = await PageModel.findOne({
      name: NAME_TOURNAMENT + '_' + data.tournamentId + '_' + dataDetailTour.nameTournament.toLowerCase() + '-' + profileData.name
    }).select({ _id: 1 })
    if (pageData) {
      await PageModel.findOneAndUpdate({
        _id: pageData._id
      }, {
        name: NAME_TOURNAMENT + '_' + updateTournament._id.toString() + '_' + data.nameTournament + '-' + profileData.name,
        url: '/' + NAME_TOURNAMENT + '/' + updateTournament._id.toString() + '/' + data.nameTournament + '-' + profileData.name,
        updatedAt: dateTime
      })
      await SeoMetaTagModel.findOneAndUpdate({
        pageId: pageData._id
      }, {
        titleTag: updateTournament.nameTournament,
        metaDescription: updateTournament.description,
        keyword: updateTournament.nameGame + ', ' + updateTournament.typeGame + ', ' + updateTournament.nameTournament,
        updatedAt: dateTime
      })
    } else {
      // save seo meta tag
      const seo = new SeoMetaTagModel({
        titleTag: data.nameTournament,
        metaDescription: data.description,
        keyword: data.nameGame + ', ' + data.typeGame + ', ' + data.nameTournament,
        metaRobots: 'index',
        createdAt: dateTime,
        updatedAt: dateTime
      })
      const saveSeo = await seo.save()
      // save seo page
      const page = new PageModel({
        seoMetaTag: saveSeo._id,
        name: NAME_TOURNAMENT + '_' + updateTournament._id.toString() + '_' + data.nameTournament,
        url: NAME_TOURNAMENT + '/' + updateTournament._id.toString() + '/' + data.nameTournament,
        type: 'auto',
        active: true,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await page.save()
    }
    return {
      data: await setReturnUpdate(updateTournament, data.address)
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listOwnerTournament = async (data: IOwnerTourList) => {
  try {
    let query: IQueryOwnerTour = {}
    let page = 0
    if (!await checkSortListTour(data.sort)) {
      throw `Sort is wrong`
    }
    if (data.typeGame) {
      if (!await checkTypeGame(data.typeGame)) {
        throw `typeGame is wrong`
      }
    }

    let sort = JSON.parse('{"' + data.sort + '":-1}')
    if (data.address != "") {
      const profileData = await ProfileModel.findOne({ address: data.address })
      if (!profileData) {
        throw `User with public address is not found`
      }
      if (
        data &&
        profileData
      ) {
        query.profile = profileData._id
      }
    }

    if (
      data &&
      data.nameGame
    ) {
      query.$or = [{
        nameGame: { '$regex': await prepareQuery(data.nameGame), '$options': 'i' }
      }, {
        nameTournament: { '$regex': await prepareQuery(data.nameGame), '$options': 'i' }
      }]
    }
    if (
      data &&
      data.nameTournament
    ) {
      query.$or = [{
        nameGame: { '$regex': await prepareQuery(data.nameTournament), '$options': 'i' }
      }, {
        nameTournament: { '$regex': await prepareQuery(data.nameTournament), '$options': 'i' }
      }]
    }
    if (
      data &&
      data.typeGame
    ) {
      query.typeGame = data.typeGame
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    if (
      data &&
      data.isStart != undefined
    ) {
      query.isStart = data.isStart
    }
    if (
      data &&
      data.isEnd != undefined
    ) {
      query.isEnd = data.isEnd
    }
    if (
      data &&
      data.isPayReward != undefined
    ) {
      query.isPayReward = data.isPayReward
    }
    if (
      data &&
      data.isRequireVerifiedEmail != undefined
    ) {
      query.isRequireVerifiedEmail = data.isRequireVerifiedEmail
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await tournamentDetailModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    const result = await tournamentDetailModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .select({
        nameTournament: 1,
        // description: 1,
        nameGame: 1,
        typeGame: 1,
        // typeRegister: 1,
        // urlRegister: 1,
        startTimeForRegister: 1,
        isRequireVerifiedEmail: 1,
        // createdAt: 1,
        // reward: 1,
        isStart: 1,
        isPayReward: 1,
        isEnd: 1,
        active: 1,
        limitParticipant: 1,
        thumbnail: 1,
        startTimeTournament: 1,
        bannerImg: 1
      })
      .populate({
        path: 'profile',
        select: '_id address role name image address email'
      })
      .lean()
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setTournamentList(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listTournament = async (data: IOwnerTourList) => {
  try {
    if (!await checkSortListTour(data.sort)) {
      throw `Sort is wrong`
    }
    if (data.typeGame) {
      if (!await checkTypeGame(data.typeGame)) {
        throw `typeGame is wrong`
      }
    }

    const nameRadis = 'TournamentListRedis'
    const resultRedis = await getListTournamentRadis(
      nameRadis
    )
    let result = resultRedis.data

    const nameGamePattern = data && data.nameGame ? new RegExp(await prepareQuery(data.nameGame), 'i') : null;
    const nameTournamentPattern = data && data.nameTournament ? new RegExp(await prepareQuery(data.nameTournament), 'i') : null;

    result = result.filter(item =>
      ((nameGamePattern ? nameGamePattern.test(item.nameGame) : true) || (nameGamePattern ? nameGamePattern.test(item.nameTournament) : true)) &&
      ((nameTournamentPattern ? nameTournamentPattern.test(item.nameGame) : true) || (nameTournamentPattern ? nameTournamentPattern.test(item.nameTournament) : true)) &&
      (data.typeGame ? item.typeGame === data.typeGame : true) &&
      (data.isStart != undefined ? item.isStart === data.isStart : true) &&
      (data.isEnd != undefined ? item.isEnd === data.isEnd : true) &&
      (data.isPayReward != undefined ? item.isPayReward === data.isPayReward : true) &&
      (data.isActive != undefined ? item.active === data.isActive : true) &&
      (data.isRequireVerifiedEmail != undefined ? item.isRequireVerifiedEmail === data.isRequireVerifiedEmail : true)
    );

    const sortBy = data.sort;
    result.sort((a, b) => {
      switch (sortBy) {
        case SORTLISTTYPE[1]:
        case SORTLISTTYPE[2]:
          return b[sortBy].localeCompare(a[sortBy]);
        default:
          return b[sortBy] - a[sortBy];
      }
    });

    let count = result.length
    let page = 0
    const limit = data.limit
    result = await checkPageLimit(result, data.limit, data.page)

    if (!data.nameGame &&
      !data.nameTournament &&
      !data.typeGame && data.isStart != undefined &&
      data.isEnd != undefined &&
      data.isPayReward != undefined &&
      data.isActive != undefined &&
      data.isRequireVerifiedEmail != undefined) {
      count = resultRedis.data.length
    }
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const addParticipant = async (data: IAddParticipant) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }
    const checkDupParticipant = await tournamentParticipantModel.findOne({
      tournamentId: data.tournamentId,
      profile: profileData._id,
    })
    if (checkDupParticipant) {
      throw `You have already registered this tournament`
    }
    const dataDetailTour = await tournamentDetailModel.findOne({
      _id: data.tournamentId,
      active: true
    })
    if (!dataDetailTour) {
      throw `Cannot proceed , tournament is canceled`
    }
    if (dataDetailTour.isStart) {
      throw `Cannot proceed , tournament is start`
    }
    if (dataDetailTour.typeRegister == TYPE_REGISTER[1]) {
      const decrypted = CryptoJS.AES.decrypt(
        decodeURIComponent(data.key.toString()), process.env.HASH_KEY_TOURNAMENT,
        {
          mode: CryptoJS.mode.CBC,
          padding: CryptoJS.pad.Pkcs7
        }
      )
      const strDecrypted = decrypted.toString(CryptoJS.enc.Utf8)
      if (!strDecrypted) {
        throw `key is wrong`
      }
      const check = await tournamentDetailModel.findOne({
        _id: strDecrypted
      })
      if (strDecrypted != data.tournamentId) {
        throw `key is wrong`
      }
      if (!check) {
        throw `key is not found`
      }
    }
    const countParticipant = await tournamentParticipantModel.countDocuments({
      tournamentId: data.tournamentId
    })
    if (countParticipant >= dataDetailTour.limitParticipant) {
      throw `participant is max`
    }
    const dateTime = new Date().getTime()
    const saveParticipant = new tournamentParticipantModel({
      address: data.address,
      profile: profileData._id,
      userInGame: data.userInGame,
      nameInGame: data.nameInGame,
      tournamentId: data.tournamentId,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await saveParticipant.save()

    if (data.discord || data.telegram) {
      await ProfileModel.findOneAndUpdate({
        address: data.address
      }, {
        discord: data.discord,
        telegram: data.telegram,
        updatedAt: dateTime,
      }, {
        new: true
      })
    }

    const listParticipant = await tournamentParticipantModel.find({
      tournamentId: data.tournamentId
    }).select({
      userInGame: 1,
      nameInGame: 1,
      address: 1,
      createdAt: 1,
    }).populate({
      path: 'profile',
      select: 'name image address discord telegram'
    }).lean()
    return {
      data: listParticipant
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listParticipant = async (data: IDetailTournament) => {
  try {
    let query: IQueryParticipant = {}
    let page = 0
    if (!await checkSortListTour(data.sort)) {
      throw `Sort is wrong`
    }

    let sort = (data.sort && data.sortBy) ? JSON.parse('{"' + data.sort + '":' + data.sortBy + '}')
      : data.sort ? JSON.parse('{"' + data.sort + '":1}')
        : '-createdAt'

    if (
      data &&
      data.isVerify != undefined
    ) {
      query.isVerify = data.isVerify
    }

    if (
      data &&
      data.nameInGame
    ) {
      query.$or = [{
        nameInGame: { '$regex': await prepareQuery(data.nameInGame), '$options': 'i' }
      }]
    }
    if (
      data &&
      data.tournamentId
    ) {
      query.tournamentId = ObjectId(data.tournamentId.toString())
    }

    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const totalParticipant = await tournamentParticipantModel.aggregate(
      [
        {
          $match: query
        },
        {
          "$lookup":
          {
            "from": "profilelocations",
            "localField": "profile",
            "foreignField": "profile",
            "as": "profilelocation"
          }
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "profile",
            "foreignField": "_id",
            "as": "profile"
          }
        }, {
          "$unwind": "$profile"
        }, {
          $count: "total"
        }
      ]
    )

    const limit: number = data.limit
    const skip: number = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = totalParticipant.length > 0 ? totalParticipant[0].total : 0

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    const result = await tournamentParticipantModel.aggregate(
      [
        {
          $match: query
        },
        {
          "$lookup":
          {
            "from": "profilelocations",
            "localField": "profile",
            "foreignField": "profile",
            "as": "profilelocation"
          }
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "profile",
            "foreignField": "_id",
            "as": "profile"
          }
        }, {
          "$unwind": "$profile"
        },
        {
          $sort: sort
        },
        {
          $skip: skip
        },
        {
          $limit: limit
        }
      ]
    )

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setReturnListParticipant(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteParticipant = async (data: IDeleteParticipant) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }
    const dataDetailTour = await tournamentDetailModel.findOne({
      _id: data.tournamentId,
      profile: profileData._id
    })
    if (!dataDetailTour) {
      throw `Your not owner`
    }
    if (dataDetailTour.isStart) {
      throw `cannot is delete , tournament is start`
    }
    await tournamentParticipantModel.deleteOne({
      _id: data.participantId
    })

    return {
      data: {
        delete: true,
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const startTournament = async (data: IStartParticipant) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }
    const dataDetailTour = await tournamentDetailModel.findOne({
      _id: data.tournamentId,
      profile: profileData._id,
      active: true
    })
    if (!dataDetailTour) {
      throw `Can't find tournament`
    }
    if (!dataDetailTour.active) {
      throw `tournament is cancel , cannot cancel`
    }
    if (dataDetailTour.isStart == true) {
      throw `Unable to start a tournament again.`
    }

    const getParticipant = await tournamentParticipantModel.find({
      tournamentId: data.tournamentId
    }).select({
      _id: 1
    }).lean()
    if (!getParticipant.length) {
      throw `No players in this tournament can't be start.`
    }

    if ((
      dataDetailTour.typeGame == TYPE_GAME[0] ||
      dataDetailTour.typeGame == TYPE_GAME[1])
      && getParticipant.length < 4) {
      throw `Less than four players cannot start the competition.`
    }
    if ((
      dataDetailTour.typeGame == TYPE_GAME[2] ||
      dataDetailTour.typeGame == TYPE_GAME[3] ||
      dataDetailTour.typeGame == TYPE_GAME[4]
    ) && getParticipant.length < 2) {
      throw `Less than two players cannot start the competition.`
    }

    const stage = await genStage(data.tournamentId.toString(), dataDetailTour.maxRound)
    const updateTournament = await tournamentDetailModel.findOneAndUpdate({
      _id: data.tournamentId
    }, {
      isStart: true,
      updatedAt: new Date().getTime(),
    }, {
      returnOriginal: false
    }).select({
      _id: 1,
      isStart: 1,
      nameTournament: 1
    })
    return {
      data: {
        isStart: updateTournament.isStart,
        ...stage
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const cancelTournament = async (data: IStartParticipant) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }
    const dataDetailTour = await tournamentDetailModel.findOne({
      _id: data.tournamentId,
      profile: profileData._id
    })
    if (!dataDetailTour) {
      throw `Can't find tournament`
    }
    if (dataDetailTour.isStart) {
      throw `cannot is cancel , tournament is start`
    }
    if (!dataDetailTour.active) {
      throw `tournament is cancel , cannot cancel`
    }

    const cancleTournamentResult: any = await cancleTournamentContract(
      data.tournamentId.toString(),
      dataDetailTour.contractTournament
    )
    if (cancleTournamentResult) {
      if (cancleTournamentResult.status !== true) {
        await validateTournamentError(cancleTournamentResult.message, dataDetailTour.contractTournament)
      }
    } else {
      throw `Smart contract ERROR!!`
    }

    const updateTournament = await tournamentDetailModel.findOneAndUpdate({
      _id: data.tournamentId
    }, {
      active: false,
    }, {
      returnOriginal: false
    }).select({
      _id: 1,
      active: 1,
      nameTournament: 1
    })
    return {
      data: updateTournament
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const setTeamWinTournament = async (data: ISetPointStage) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }
    const dataDetailTour = await tournamentDetailModel.findOne({
      _id: data.tournamentId,
      profile: profileData._id
    })
    if (!dataDetailTour) {
      throw `Can't find tournament`
    }

    data.isBet = dataDetailTour.isBet

    const setPoint = await setPointStage(data)
    if (!setPoint) {
      throw `setPointStage is fail`
    }

    const stage = await getStageALL(data.tournamentId.toString(), null)
    return {
      data: stage
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const setCurrentRound = async (data: ISetCurrentRound) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }
    const dataDetailTour = await tournamentDetailModel.findOne({
      _id: data.tournamentId,
      profile: profileData._id
    })
    if (!dataDetailTour) {
      throw `Can't find tournament`
    }

    var updateCurrentRound
    if (dataDetailTour.typeGame == TYPE_GAME[3]) {
      const lastMatch = await TournamentStageModel.find({
        tournamentId: data.tournamentId
      }, {
        match: 1,
        isWinParticipantId: 1
      }).sort({
        match: -1
      }).limit(1)

      if (lastMatch[0].isWinParticipantId) {
        await setbetWin({
          isBet: dataDetailTour.isBet,
          tournamentId: data.tournamentId,
          stageId: lastMatch[0]._id,
          winParticipantId: lastMatch[0].isWinParticipantId,
          contractBetting: dataDetailTour.contractBetting
        })
      }

      updateCurrentRound = await tournamentDetailModel.findOneAndUpdate({
        _id: data.tournamentId
      }, {
        isEnd: true,
      }, {
        returnOriginal: false
      }).select({
        _id: 1,
        isEnd: 1,
        nameTournament: 1
      })
    } else if (dataDetailTour.typeGame == TYPE_GAME[4]) {
      if (data.currentRound > dataDetailTour.maxRound) {
        const totalScore = await tablePointsScored(data.tournamentId.toString())
        await setbetWin({
          isBet: dataDetailTour.isBet,
          tournamentId: data.tournamentId,
          stageId: data.tournamentId,
          winParticipantId: totalScore[0].participantId._id,
          contractBetting: dataDetailTour.contractBetting
        })

        updateCurrentRound = await tournamentDetailModel.findOneAndUpdate({
          _id: data.tournamentId
        }, {
          isEnd: true,
        }, {
          returnOriginal: false
        }).select({
          _id: 1,
          isEnd: 1,
          nameTournament: 1
        })
      } else {
        updateCurrentRound = await tournamentDetailModel.findOneAndUpdate({
          _id: data.tournamentId
        }, {
          currentRound: data.currentRound,
        }, {
          returnOriginal: false
        }).select({
          _id: 1,
          currentRound: 1,
          nameTournament: 1,
          isEnd: 1
        })
      }
    }

    return {
      data: updateCurrentRound
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const payTeamWinTournament = async (data: IDetailTournament) => {
  try {

    const payReward = await payTokenTournament(data.tournamentId.toString())

    return {
      data: payReward
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailTournament = async (data: IDetailTournament) => {
  try {
    const profileOwner = await ProfileModel.findOne({ address: data.address })
    let isShowApiKey = null
    if (profileOwner) {
      const checkOwner = await tournamentDetailModel.findOne({ _id: data.tournamentId, profile: profileOwner._id })
      if (checkOwner) {
        isShowApiKey = 1
      } else {
        isShowApiKey = ''
      }
    } else {
      isShowApiKey = ''
    }

    let result = await tournamentDetailModel
      .findOne({
        _id: data.tournamentId
      })
      .select({
        nameTournament: 1,
        description: 1,
        nameGame: 1,
        typeGame: 1,
        typeRegister: 1,
        urlRegister: isShowApiKey,
        startTimeForRegister: 1,
        isRequireVerifiedEmail: 1,
        createdAt: 1,
        updatedAt: 1,
        reward: 1,
        isStart: 1,
        isPayReward: 1,
        limitParticipant: 1,
        isEnd: 1,
        isBet: 1,
        active: 1,
        thumbnail: 1,
        startTimeTournament: 1,
        bannerImg: 1,
        maxRound: 1,
        currentRound: 1,
        apiKey: isShowApiKey,
        linkArray: 1,
        isCreateBetSuccess: 1,
        contractBetting: 1,
        contractTournament: 1,
        rewardTokenAddress: 1,
        rewardTokenSymbol: 1
      })
      .populate({
        path: 'profile',
        select: 'address image name',
      }).lean()

    if (!result) {
      throw `tournamentId is not found.`
    }

    const totalParticipant = await tournamentParticipantModel.countDocuments({
      tournamentId: data.tournamentId
    })

    if (result.typeGame == TYPE_GAME[2]) {
      const countMaxRound = await findMaxRound(data.tournamentId.toString())
      const countMatchPerRound = await tournamentStageModel.countDocuments({
        tournamentId: data.tournamentId,
        stage: 'round 1'
      })
      const macth = await tournamentStageModel.countDocuments({
        tournamentId: data.tournamentId,
        isWinParticipantId: { $ne: null }
      })
      const maxRound = countMaxRound[0] ? countMaxRound[0].totalStage : 0
      result = {
        ...result,
        maxRound: maxRound,
        matchPerRound: countMatchPerRound,
        match: macth,
        totalMatch: maxRound * countMatchPerRound
      }
    }

    const stage = await getStageALL(data.tournamentId.toString(), data.round)
    return {
      data: {
        contractBetting: result.contractBetting,
        contractTournament: result.contractTournament,
        detail: await setReturnTimeForDetail({ ...result, totalParticipant }),
        ...stage,
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listWinTournament = async (data: IDetailTournament) => {
  try {
    const teamWinner = await getTeamWinner(data.tournamentId.toString())
    return {
      data: {
        detail: teamWinner,
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const chooseTeamTournament = async (data: IBetTourChoose) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const resultTour = await tournamentDetailModel.findOne({
      _id: data.tournamentId,
      active: true
    })
    if (resultTour.typeGame != TYPE_GAME[4]) {
      const dataStage = await TournamentStageModel.findOne({
        _id: data.stageId,
        tournamentId: data.tournamentId
      })
      if (!dataStage) {
        throw `match is not found `
      }

      const indexTeam = dataStage.participantId.findIndex((item) =>
        item._id.toString() == data.participantId.toString()
      )
      if (indexTeam === -1) {
        throw `teamId invalid`
      }
    } else {
      const dataScore = await TournamentScoreModel.findOne({
        tournamentId: data.tournamentId,
        participantId: data.participantId
      })
      if (!dataScore) {
        throw `match is not found or participantId invalid`
      }
    }
    const dateTime = new Date().getTime()
    const dataResult: any = new TourBetChooseModel({
      address: data.address,
      profile: profileData._id,
      tournament: data.tournamentId,
      stage: data.stageId,
      participant: data.participantId,
      amount: data.amount,
      isWin: null,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    const idChoose = await dataResult.save()
    const resultBetUser: any = idChoose ? await TourBetChooseModel.aggregate([
      {
        $match: {
          profile: ObjectId(profileData._id.toString()),
          tournament: ObjectId(data.tournamentId.toString()),
          stage: ObjectId(data.stageId.toString()),
          participant: ObjectId(data.participantId.toString()),
        }
      },
      {
        $group:
        {
          _id: {
            tournament: "$tournament",
            stage: "$stage",
            participant: "$participant",
          },
          sumCountBetAmount: { $sum: "$amount" },
        }
      }, {
        $project: {
          "_id": 0,
          "participant": "$_id.participant",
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

const getListRewardTournament = async (data: IListTournamentReward) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const limit = data.limit
    const page = data.page ? data.page : 0
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const countAgg: any = await TourBetChooseModel.aggregate([
      {
        $match: {
          profile: ObjectId(profileData._id.toString()),
          isWin: true
        }
      },
      {
        $group:
        {
          _id: {
            tournament: "$tournament",
            stage: "$stage",
            participant: "$participant",
            isWithdraw: "$isWithdraw",
          },
          sumCountBetAmount: { $sum: "$amount" },
        }
      }, {
        $project: {
          "_id": 0,
          "participant": "$_id.participant",
          "stage": "$_id.stage",
          "tournament": "$_id.tournament",
          "isWithdraw": "$_id.isWithdraw",
          "sumCountBetAmount": "$sumCountBetAmount"
        }
      }, {
        $group: { _id: null, count: { $sum: 1 } }
      },
      {
        $project: { _id: 0, }
      },
    ])
    let count: number = countAgg.length ? +countAgg[0].count : 0
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const resultBetUser: any = await TourBetChooseModel.aggregate([
      {
        $match: {
          profile: ObjectId(profileData._id.toString()),
          isWin: true
        }
      },
      {
        $group:
        {
          _id: {
            tournament: "$tournament",
            stage: "$stage",
            participant: "$participant",
            isWithdraw: "$isWithdraw",
          },
          sumCountBetAmount: { $sum: "$amount" },
        }
      }, {
        $project: {
          "_id": 0,
          "participant": "$_id.participant",
          "stage": "$_id.stage",
          "tournament": "$_id.tournament",
          "isWithdraw": "$_id.isWithdraw",
          "sumCountBetAmount": "$sumCountBetAmount"
        }
      }, {
        $sort: {
          isWithdraw: 1
        }
      }, {
        $skip: page
      }, {
        $limit: limit
      }
    ])
    return {
      data: {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: resultBetUser.length ? resultBetUser : {}
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const withdrawRewardTournament = async (data: IBetTourChoose) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }
    const dateTime = new Date().getTime()
    const dataResult: any = await TourBetChooseModel.updateMany({
      address: data.address,
      profile: profileData._id,
      tournament: data.tournamentId,
      stage: data.stageId
    }, {
      $set: {
        isWithdraw: true,
        updatedAt: dateTime,
      }
    }, {
      returnOriginal: false
    })
    return {
      data: {
        massage: dataResult.ok ? "update success" : "update fail"
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const closeBetTournament = async (data: ISetPointStage) => {
  try {
    const resultTour = await tournamentDetailModel.findOne({
      _id: data.tournamentId,
      active: true
    })
    data.isBet = resultTour.isBet

    if (resultTour.typeGame != TYPE_GAME[4]) {
      const stage = await setCloseBet({
        isBet: data.isBet,
        tournamentId: data.tournamentId,
        stageId: data.stageId,
        contractBetting: resultTour.contractBetting
      })

      const dataStage = await TournamentStageModel.findOne({
        _id: data.stageId,
        tournamentId: data.tournamentId
      })

      if (!dataStage) {
        throw `match is not found `
      }
      return {
        data: stage
      }
    } else {
      const dataScore = await TournamentScoreModel.findOne({
        tournamentId: data.tournamentId
      })
      if (!dataScore) {
        throw `match is not found or participantId invalid`
      }
      if (data.isBet) {
        if (process.env.BETTING_TOURNAMENT_V3_ADDRESS) {
          const setToWin: any = await closeBettingTournament(data.tournamentId.toString(), resultTour.contractBetting)
          if (setToWin) {
            if (setToWin.status !== true) {
              if (setToWin.message && setToWin.message.search("Tournament betting period closed") == -1) {
                await validateBettingError(setToWin.message, resultTour.contractBetting)
              }
            }
          } else {
            throw `Smart contract ERROR!`
          }
        }
      }
      return {
        isStart: true
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const checkRegister = async (data: ICheckRegister) => {
  try {
    let isRegister = false
    const profileData = await ProfileModel.findOne({ address: data.address })
    let checkDupParticipant
    if (profileData) {
      checkDupParticipant = await tournamentParticipantModel.findOne({
        tournamentId: data.tournamentId,
        profile: profileData._id,
      })
      isRegister = checkDupParticipant ? true : false
    }
    return {
      data: {
        isRegister: isRegister
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listStageRound = async (tournamentId: string, round: number) => {
  try {
    const arrayMatch = await tournamentStageModel.aggregate([
      {
        $match: {
          tournamentId: ObjectId(tournamentId.toString()),
          stage: `round ` + round
        }
      },
      {
        "$lookup": {
          "from": "tournamentparticipants",
          "let": { participantIds: "$participantId" },
          "pipeline": [
            { "$match": { "$expr": { "$in": ["$_id", "$$participantIds"] } } },
            { $lookup: { from: "profiles", localField: "profile", foreignField: "_id", as: "profile" } },
            { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            {
              $lookup: {
                from: "profilelocations",
                localField: "profile._id",
                foreignField: "profile",
                as: "profilelocation"
              }
            },
            { "$unwind": { "path": "$profilelocation", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "participantId"
        }
      },
      {
        "$lookup":
        {
          "from": "tournamentparticipants",
          "let": { isWinParticipantIds: "$isWinParticipantId" },
          "pipeline": [
            { "$match": { "$expr": { "$eq": ["$_id", "$$isWinParticipantIds"] } } },
            // { $lookup: { from: "profiles", localField: "profile", foreignField: "_id", as: "profile" } },
            // { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            // { $lookup: { from: "profilelocations", localField: "profile._id", foreignField: "profile", as: "profilelocation" } },
            // { "$unwind": { "path": "$profilelocation", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "isWinParticipantId"
        }
      },
      { "$unwind": { "path": "$isWinParticipantId", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: "$_id",
          backStageId: "$backStageId",
          backMatch: "$backMatch",
          stage: "$stage",
          match: "$match",
          point: "$point",
          isWinParticipantId: {
            _id: "$isWinParticipantId._id",
            profile: "$isWinParticipantId.profile",
            userInGame: "$isWinParticipantId.userInGame",
            nameInGame: "$isWinParticipantId.nameInGame",
            address: "$isWinParticipantId.address"
          },
          isDraw: "$isDraw",
          "participantId._id": 1,
          "participantId.isVerify": 1,
          "participantId.address": 1,
          "participantId.userInGame": 1,
          "participantId.nameInGame": 1,
          "participantId.city": { $arrayElemAt: ["$participantId.profilelocation.city", 0] },
          "participantId.countryCode": { $arrayElemAt: ["$participantId.profilelocation.countryCode", 0] },
          "participantId.countryName": { $arrayElemAt: ["$participantId.profilelocation.countryName", 0] },
          "participantId.countryFlagEmoji": { $arrayElemAt: ["$participantId.profilelocation.countryFlagEmoji", 0] },
          "participantId.profile._id": 1
        },
      },
    ])
    const maxRound = await findMaxRound(tournamentId)
    if (arrayMatch.length < 1) {
      return {
        currentRound: 0,
        maxRound: 0,
        data: []
      }
    }

    return {
      currentRound: arrayMatch[0].stage,
      maxRound: maxRound[0].totalStage,
      data: arrayMatch
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listTablePointsScored = async (data: IListTablePointsScored) => {
  try {
    const {
      tournamentId,
      page,
      sort,
      limit,
      userInGame,
      nameInGame,
    } = data
    let query: IQueryTable = {}
    query.tournamentId = ObjectId(tournamentId.toString())
    const sortData = JSON.parse('{"' + sort + '":-1}')
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    if (nameInGame) {
      query.nameInGame = { '$regex': nameInGame, '$options': 'i' }
    }
    if (userInGame) {
      query.userInGame = { '$regex': userInGame, '$options': 'i' }
    }

    const count: number = await tournamentParticipantModel.countDocuments(query)
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    const participantInfo = await tournamentParticipantModel.aggregate(
      [
        {
          $match: {
            ...query
          }
        },
        {
          "$lookup":
          {
            "from": "profilelocations",
            "localField": "profile",
            "foreignField": "profile",
            "as": "profilelocation"
          }
        }, {
          "$unwind": "$profilelocation"
        },
        {
          $project: {
            _id: 1,
            tournamentId: 1,
            address: 1,
            profile: 1,
            userInGame: 1,
            nameInGame: 1,
            city: "$profilelocation.city",
            countryCode: "$profilelocation.countryCode",
            countryName: "$profilelocation.countryName",
            countryFlagEmoji: "$profilelocation.countryFlagEmoji",
          }
        }
      ]
    )
      .sort(sortData)
      .skip(skip)
      .limit(limit)

    let sumPoint = await TournamentScoreModel.aggregate(
      [
        {
          $match: {
            tournamentId: ObjectId(tournamentId.toString())
          }
        },
        {
          $group:
          {
            _id: {
              participantId: "$participantId",
              tournamentId: "$tournamentId",
            },
            sumPoint: { $sum: "$sumPoint" },
            totalRound: { $sum: 1 },
            countLose: { $sum: "$countLose" },
            countWin: { $sum: "$countWin" },
            countDraw: { $sum: "$countDraw" },
          }
        },
        {
          $project: {
            _id: "",
            tournamentId: "$_id.tournamentId",
            participantId: "$_id.participantId",
            sumPoint: "$sumPoint",
            totalRound: "$totalRound",
            countLose: "$countLose",
            countWin: "$countWin",
            countDraw: "$countDraw"
          }
        },
        {
          "$sort": {
            "sumPoint": -1
          }
        }
      ]
    )

    const countSumPoint = sumPoint.length
    for (let i = 0; i < countSumPoint; i++) {
      if (countSumPoint > 0) {
        sumPoint[i] = {
          ...sumPoint[i],
          rank: i + 1
        }
      }
    }

    const mapParticipantAndScore = participantInfo.map((participantInfo) => {
      const findIndexData = sumPoint.findIndex((x: any) => {
        return x.participantId.toString() === participantInfo._id.toString()
      })
      if (findIndexData >= 0) {
        return {
          ...participantInfo,
          ...sumPoint[findIndexData]
        }
      } else {
        return {
          ...participantInfo,
          sumPoint: 0,
          totalRound: 0,
          countLose: 0,
          countWin: 0,
          countDraw: 0,
          rank: countSumPoint + 1
        }
      }
    })

    mapParticipantAndScore.sort((a, b) => {
      return a.rank - b.rank
    })

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: mapParticipantAndScore
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getStageRound = async (tournamentId: string) => {
  try {
    const getTournamentStage = await tournamentStageModel.aggregate([
      {
        $match: {
          tournamentId: ObjectId(tournamentId.toString())
        }
      },
      {
        $group: {
          _id: {
            stage: "$stage"
          },
          stageId: { $push: "$_id" }
        }
      },
      {
        $project: {
          _id: 0,
          round: "$_id.stage",
          stageId: "$stageId",
        }
      },
      {
        $sort: {
          round: 1,
        }
      }
    ])

    return {
      data: getTournamentStage
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createTournament,
  updateTournament,
  listOwnerTournament,
  listTournament,
  addParticipant,
  deleteParticipant,
  detailTournament,
  startTournament,
  listParticipant,
  setTeamWinTournament,
  listWinTournament,
  payTeamWinTournament,
  cancelTournament,
  chooseTeamTournament,
  getListRewardTournament,
  withdrawRewardTournament,
  closeBetTournament,
  setCurrentRound,
  checkRegister,
  listStageRound,
  listTablePointsScored,
  getStageRound
}