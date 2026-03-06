import IcoTempModel from "../../models/icoTemp"
import ProfileModel from "../../models/profile"
import IcoView from "../../models/icoView"
import IcoModel from "../../models/ico"
import IcoTransactionModel from "../../models/icoTransaction"
import {
  IDetailIco,
  IDetailMyIco,
  IListIco,
  IListMyIco,
  IQuery,
  ISaveIcoTransaction,
  IListEndPaidIco,
  IListEndPaidQuery,
  IRefundIco
} from "../../types/ico"
import {
  COUNTVIEW_CONFIG
} from "../../consts/project"
import {
  SORTLISTTYPE
} from "../../consts/ico"
import {
  checkTags
} from "../../utils/project/projectTemp"
import {
  setIco,
  checkSortList,
  getListICORadis
} from "../../utils/ico/ico"
import {
  prepareQuery
} from "../../helpers/query"
import {
  getMyIcoFromRedis
} from "../../helpers/ico"
import {
  getRpcFaster,
  findChainIdByName
} from "../../helpers/rpc"
import { checkPageLimit } from "../../helpers/validateFunction"

import mongoose from "mongoose"

const ObjectId = mongoose.Types.ObjectId

const detailIco = async (data: IDetailIco) => {
  try {
    const query: any = data.nameTokenIco ? {
      nameTokenIco: (data.nameTokenIco).toUpperCase(),
      active: true,
      isPublish: true
    } : {
      _id: data.icoId,
      active: true,
      isPublish: true
    }

    const dateTime = new Date().getTime()
    const icoView = await IcoView.findOne({
      ipAddress: data.ipAddress
    }).sort({
      createdAt: -1
    })

    let saveCountIcoView = new IcoView({
      ico: data.icoId,
      ipAddress: data.ipAddress,
      createdAt: dateTime,
      updatedAt: dateTime,
    })

    if (icoView) {
      const time: number = dateTime - icoView.createdAt
      if (time > COUNTVIEW_CONFIG) {
        await IcoModel.updateOne(query, {
          $inc: {
            view: 1
          },
          updatedAt: dateTime,
        }, {
          returnOriginal: false
        })
        await saveCountIcoView.save()
      }
    } else {
      await IcoModel.updateOne(query, {
        $inc: {
          view: 1
        },
        updatedAt: dateTime,
      }, {
        returnOriginal: false
      })
      await saveCountIcoView.save()
    }

    //Aggregate
    if (query._id) {
      query._id = ObjectId(query._id)
    }
    const foundIco = await IcoModel.aggregate([{
      $match: query
    }, {
      "$lookup":
      {
        "from": "profiles",
        "localField": "profile",
        "foreignField": "_id",
        "pipeline": [{
          $project: {
            address: 1,
            email: 1,
            name: 1
          }
        }],
        "as": "profile"
      },
    },
    { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
    {
      "$lookup":
      {
        "from": "stablecoins",
        "localField": "stableCoin",
        "foreignField": "_id",
        "pipeline": [{
          $project: {
            image: 1,
            symbol: 1,
            addressCoin: 1
          }
        }],
        "as": "stableCoin"
      },
    },
    { "$unwind": { "path": "$stableCoin", "preserveNullAndEmptyArrays": true } },
    ])

    const icoResultView = foundIco.length > 0 ? foundIco[0] : null

    if (!icoResultView) {
      throw `icoId is not found`
    }
    const checkDate = new Date()
    if (checkDate > icoResultView.saleEnd) {
      throw `Not in the ico's period`
    }

    // Get rpc fatest
    let chainDataId = icoResultView.onChainId ? icoResultView.onChainId : null
    const onChain = icoResultView.onChain ? icoResultView.onChain : null
    if (!chainDataId && onChain) {
      chainDataId = await findChainIdByName(onChain)
    }
    const rpcFasterData = await getRpcFaster(chainDataId)
    icoResultView.chain = rpcFasterData

    const icoTempId = await IcoTempModel.findOne({
      ico: icoResultView._id
    }, {
      _id: 1
    })
    let roundPaid = []
    for (let i = 0; i < icoResultView.roundPaid.length; i++) {
      roundPaid.push({
        _id: icoResultView.roundPaid[i]._id,
        interval: (new Date(icoResultView.roundPaid[i].interval)).getTime(),
        portion: icoResultView.roundPaid[i].portion
      })
    }

    return {
      data: {
        ico: icoResultView._id,
        icon: icoResultView.icon,
        headerImg: icoResultView.headerImg ? icoResultView.headerImg : '',
        thumbnail: icoResultView.thumbnail ? icoResultView.thumbnail : '',
        nameIco: icoResultView.nameIco,
        nameTokenIco: icoResultView.nameTokenIco,
        addressTokenIco: icoResultView.addressTokenIco,
        symbol: icoResultView.symbol,
        whitePaper: icoResultView.whitePaper,
        onePager: icoResultView.onePager,
        tokenomics: icoResultView.tokenomics,
        fundraiseGoal: icoResultView.fundraiseGoal,
        view: icoResultView.view,
        tags: icoResultView.tags,
        saleEnd: (new Date(icoResultView.saleEnd)).getTime(),
        descriptionMutiple: icoResultView.descriptionMutiple,
        contacts: icoResultView.contacts,
        icoTempId: icoTempId ? icoTempId : '',
        rate: icoResultView.rate,
        limitBuyingPerUser: icoResultView.limitBuyingPerUser,
        saleStart: (new Date(icoResultView.saleStart)).getTime(),
        icoAddress: icoResultView.icoAddress ? icoResultView.icoAddress : '',
        isSubscript: icoResultView.isSubscript,
        roundPaid: roundPaid,
        addressTokenStableCoin: icoResultView.stableCoin ? icoResultView.stableCoin.addressCoin : icoResultView.addressTokenStableCoin,
        stableCoin: icoResultView.stableCoin ? icoResultView.stableCoin._id : '',
        symbolStableCoin: icoResultView.stableCoin ? icoResultView.stableCoin.symbol : icoResultView.symbolStableCoin,
        imageStableCoin: icoResultView.stableCoin ? icoResultView.stableCoin.image : '',
        isSwapToken: icoResultView.isSwapToken ? icoResultView.isSwapToken : false,
        isPublish: icoResultView.isPublish ? icoResultView.isPublish : false,
        chainId: icoResultView.onChainId ? icoResultView.onChainId.chainId : icoResultView.chainId,
        onChainId: icoResultView.onChainId ? icoResultView.onChainId._id : '',
        onChain: icoResultView.onChainId ? icoResultView.onChainId.name : icoResultView.onChain,
        imageChain: icoResultView.onChainId ? icoResultView.onChainId.image : '',
        chain: icoResultView.chain,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listIco = async (data: IListIco) => {
  try {
    let query: IQuery = {}
    let page = 0
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }

    let collation = {}
    if (data.sort != "createdAt") {
      collation = JSON.parse('{"locale": "en_US", "numericOrdering": true}')
    }

    query.active = true
    query.isPublish = true
    const checkTime = new Date().getTime()
    query.saleEnd = { $gte: checkTime }

    if (
      data &&
      data.page
    ) {
      page = data.page
    }
    const limit = data.limit

    const nameRadis = 'IcoListRedis'
    const resultRedis = await getListICORadis(
      nameRadis,
      query,
    )
    let result = resultRedis.data

    const searchPattern = data && data.search ? new RegExp(await prepareQuery(data.search), 'i') : null;
    const tagsPattern = data && data.tags ? data.tags.replace(/ /g, '').split(',') : null;
    if (!await checkTags(tagsPattern)) {
      throw `Tags is wrong`
    }

    result = result.filter(item =>
      ((searchPattern ? searchPattern.test(item.nameIco) : true) || (searchPattern ? searchPattern.test(item.nameTokenIco) : true)) &&
      (tagsPattern ? tagsPattern.some(tag => item.tags.includes(tag)) : true) &&
      (data.onChain ? item.onChain === data.onChain : true)
    );

    switch (data.sort) {
      case "createdAt":
        result.sort((a, b) => (data.sortAsc ? a.createdAt - b.createdAt : b.createdAt - a.createdAt));
        break;
      case SORTLISTTYPE[2]:
      case SORTLISTTYPE[3]:
        result.sort((a, b) => (data.sortAsc ? a[data.sort].localeCompare(b[data.sort]) : b[data.sort].localeCompare(a[data.sort])));
      default:
        if (data.sort) {
          result.sort((a, b) => (data.sortAsc ? a[data.sort] - b[data.sort] : b[data.sort] - a[data.sort]));
        }
        break;
    }

    let count = result.length
    result = await checkPageLimit(result, data.limit, data.page)
    if (!data.search && !data.tags && !data.onChain) {
      count = resultRedis.data.length
    }

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setIco(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const saveIcoTransaction = async (data: ISaveIcoTransaction) => {
  try {
    const profileInfo = await ProfileModel.findOne({ address: data.address })
    if (!profileInfo) {
      throw `Profile not found.`
    }

    const foundIco = await IcoModel.aggregate([{
      $match: {
        _id: ObjectId(data.ico.toString())
      }
    }, {
      "$lookup":
      {
        "from": "stablecoins",
        "localField": "stableCoin",
        "foreignField": "_id",
        "pipeline": [{
          $project: {
            symbol: 1,
            image: 1,
            addressCoin: 1
          }
        }],
        "as": "stableCoin"
      },
    },
    { "$unwind": { "path": "$stableCoin", "preserveNullAndEmptyArrays": true } },
    {
      "$lookup":
      {
        "from": "chains",
        "localField": "onChainId",
        "foreignField": "_id",
        "as": "chain"
      },
    },
    { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
    {
      "$lookup":
      {
        "from": "chainlists",
        "localField": "onChainId",
        "foreignField": "chain",
        "pipeline": [
          { $sample: { size: 1 } }
        ],
        "as": "chainList"
      },
    },
    { "$unwind": { "path": "$chainList", "preserveNullAndEmptyArrays": true } },
    {
      $project: {
        ico: 1,
        onChainId: {
          $ifNull: ["$onChainId", null]
        },
        onChain: {
          $ifNull: ["$onChain", null]
        },
      }
    }
    ])
    const icoInfo = foundIco.length > 0 ? foundIco[0] : null
    if (!icoInfo) {
      throw `Ico not found, Please try again.`
    }

    let chainDataId = icoInfo.onChainId
    const onChain = icoInfo.onChain
    if (!chainDataId && onChain) {
      chainDataId = await findChainIdByName(onChain)
    }
    const rpcFasterData = await getRpcFaster(chainDataId)
    icoInfo.chain = rpcFasterData

    const dateTime = new Date().getTime()
    const newIcoTransaction: any = new IcoTransactionModel({
      ico: data.ico,
      profile: profileInfo._id,
      amount: data.amount,
      amountUSD: +data.amount,
      active: true,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newIcoTransaction.save()

    return {
      data: {
        active: newIcoTransaction.active,
        isRefund: newIcoTransaction.isRefund,
        createdAt: newIcoTransaction.createdAt,
        updatedAt: newIcoTransaction.updatedAt,
        _id: newIcoTransaction._id,
        ico: newIcoTransaction.ico,
        profile: newIcoTransaction.profile,
        amount: newIcoTransaction.amount,
        amountUSD: newIcoTransaction.amountUSD,
        __v: newIcoTransaction.__v,
        chain: icoInfo.chain
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const myListIco = async (data: IListMyIco) => {
  try {
    const profileInfo = await ProfileModel.findOne({ address: data.address })
    if (!profileInfo) {
      throw `Profile not found.`
    }
    const page = data.page
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }

    let sort = data.sortAsc ? JSON.parse('{"' + data.sort + '":1}') : JSON.parse('{"' + data.sort + '":-1}')

    if (data.sort == SORTLISTTYPE[10]) {
      sort = {
        hasNextClaim: -1,
        nextClaim: 1,
        createdAt: 1
      }
    }
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const date = new Date()

    let count = await IcoTransactionModel.aggregate(
      [
        {
          $match: {
            profile: profileInfo._id,
            active: true
          }
        },
        {
          $group: {
            _id: '$ico',
            doc: { $first: '$$ROOT' },
          }
        },
        {
          $unwind: '$_id'
        },
        {
          $project: {
            _id: '$doc._id',
            active: '$doc.active',
            createdAt: {
              $toLong: '$doc.createdAt'
            },
            updatedAt: {
              $toLong: '$doc.updatedAt'
            },
            ico: '$doc.ico',
            profile: '$doc.profile',
            amount: '$doc.amount'
          }
        },
        {
          "$lookup":
          {
            "from": "icos",
            "localField": "ico",
            "foreignField": "_id",
            "as": "ico"
          },
        },
        { "$unwind": { "path": "$ico", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "icotemps",
            "localField": "ico.icoTemp",
            "foreignField": "_id",
            "as": "icotemp"
          },
        },
        { "$unwind": { "path": "$icotemp", "preserveNullAndEmptyArrays": true } },
        {
          $count: "total"
        }
      ]
    )

    let result = await IcoTransactionModel.aggregate(
      [
        {
          $match: {
            profile: profileInfo._id,
            active: true
          }
        },
        {
          $group: {
            _id: '$ico',
            doc: { $first: '$$ROOT' },
          }
        },
        {
          $unwind: '$_id'
        },
        {
          $project: {
            _id: '$doc._id',
            active: '$doc.active',
            createdAt: {
              $toLong: '$doc.createdAt'
            },
            updatedAt: {
              $toLong: '$doc.updatedAt'
            },
            ico: '$doc.ico',
            profile: '$doc.profile',
            isRefund: {
              $ifNull: ["$doc.isRefund", false]
            },
            amount: '$doc.amount'
          }
        },
        {
          "$lookup":
          {
            "from": "icos",
            "localField": "ico",
            "foreignField": "_id",
            "as": "ico",
            "pipeline": [
              {
                "$addFields": {
                  "nextClaim": {
                    "$filter": {
                      "input": "$roundPaid",
                      "as": "round",
                      "cond": { "$gte": ["$$round.interval", date] }
                    }
                  }
                }
              },
              { "$addFields": { "nextClaim": { "$slice": ["$nextClaim", 0, 1] } } },
              { "$unwind": { "path": "$nextClaim", "preserveNullAndEmptyArrays": true } },
              {
                "$addFields": {
                  "nextClaim": {
                    $ifNull: ["$nextClaim.interval", 0]
                  }
                }
              },
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "stableCoin",
                  "foreignField": "_id",
                  "as": "stableCoin"
                },
              },
              { "$unwind": { "path": "$stableCoin", "preserveNullAndEmptyArrays": true } },
            ],
          },
        },
        { "$unwind": { "path": "$ico", "preserveNullAndEmptyArrays": true } },
        {
          "$addFields": {
            "nextClaim": "$ico.nextClaim",
            "hasNextClaim": {
              $cond: { if: { $eq: ["$ico.nextClaim", 0] }, then: false, else: true }
            }
          }
        },
        {
          $sort: sort
        },
        {
          $skip: skip
        },
        {
          $limit: limit
        },
        {
          $project: {
            _id: 1,
            profile: 1,
            isRefund: 1,
            nextClaim: {
              $toLong: '$nextClaim'
            },
            hasNextClaim: 1,
            ico: {
              _id: "$ico._id",
              icon: "$ico.icon",
              headerImg: "$ico.headerImg",
              thumbnail: "$ico.thumbnail",
              nameIco: "$ico.nameIco",
              nameTokenIco: "$ico.nameTokenIco",
              icoAddress: {
                $ifNull: ["$ico.icoAddress", null]
              },
              addressTokenIco: "$ico.addressTokenIco",
              fundraiseGoal: "$ico.fundraiseGoal",
              rate: "$ico.rate",
              limitBuyingPerUser: "$ico.limitBuyingPerUser",
              saleEnd: { $toLong: "$ico.saleEnd" },
              saleStart: { $toLong: "$ico.saleStart" },
              roundPaid: "$ico.roundPaid",
              addressTokenStableCoin: {
                $ifNull: ["$ico.stableCoin.addressCoin", "$ico.addressTokenStableCoin"]
              },
              symbolStableCoin: {
                $ifNull: ["$ico.stableCoin.symbol", "$ico.symbolStableCoin"]
              },
              imageStableCoin: {
                $ifNull: ["$ico.stableCoin.image", null]
              },
              stableCoin: {
                $ifNull: ["$ico.stableCoin._id", ""]
              },
              onChainId: {
                $ifNull: ["$ico.onChainId._id", null]
              },
              onChain: {
                $ifNull: ["$ico.onChain", null]
              },
              chainId: {
                $ifNull: ["$ico.onChainId.chainId", "$ico.chainId"]
              },
              isSwapToken: {
                $ifNull: ["$ico.isSwapToken", false]
              },
              isPublish: {
                $ifNull: ["$ico.isPublish", false]
              },
            }
          }
        }
      ]
    )

    if (!result.length) {
      return {
        count: 0,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    for (let index = 0; index < result.length; index++) {
      let chainDataId = result[index].ico.onChainId
      const onChain = result[index].ico.onChain
      if (!chainDataId && onChain) {
        chainDataId = await findChainIdByName(onChain)
      }
      const rpcFasterData = await getRpcFaster(chainDataId)
      result[index].chain = rpcFasterData
    }

    const dateTime = new Date().getTime()

    for (let i = 0; i < result.length; i++) {
      let setDataWithdrawAmount = {
        canClaim: false,
        canWithdraw: 0,
        numberOfTime: 0,
        theTimes: 0,
        dateClaim: 0,
        endClaim: false
      }

      const getData = await getMyIcoFromRedis(result[i]._id, result[i].profile, result[i].ico.icoAddress, data.address)
      const roundPaid = result[i].ico.roundPaid
      const countRoundPaid = roundPaid.length

      //find current round
      const findCurrentRoundIndex = roundPaid.findIndex(round => new Date(round.interval).getTime() > dateTime)

      //pass every round
      if (findCurrentRoundIndex == -1) {
        setDataWithdrawAmount.theTimes = countRoundPaid
        setDataWithdrawAmount.endClaim = true
        setDataWithdrawAmount.dateClaim = new Date().getTime()
      } else {  //In round
        setDataWithdrawAmount.theTimes = findCurrentRoundIndex
        setDataWithdrawAmount.dateClaim = new Date(roundPaid[findCurrentRoundIndex].interval).getTime()
      }

      // Check canclaim
      if (getData.canWithdraw > 0) {
        setDataWithdrawAmount.canClaim = true
      } else if (getData.canWithdraw == 0) {
        setDataWithdrawAmount.canClaim = false
      }

      setDataWithdrawAmount.numberOfTime = countRoundPaid
      setDataWithdrawAmount.canWithdraw = getData.canWithdraw

      // Convert roundPaid interval to timestamp
      for (let j = 0; j < result[i].ico.roundPaid.length; j++) {
        result[i].ico.roundPaid[j].interval = (new Date(result[i].ico.roundPaid[j].interval)).getTime()
      }

      result[i] = {
        ...result[i],
        ...getData,
        ...setDataWithdrawAmount
      }
    }

    return {
      count: count[0].total,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const myDetailIco = async (data: IDetailMyIco) => {
  try {
    const profileInfo = await ProfileModel.findOne({ address: data.address })
    if (!profileInfo) {
      throw `Profile not found.`
    }

    let result = await IcoTransactionModel.findOne({
      ico: data.ico
    }).populate({
      path: 'ico',
      select: '' +
        '_id ' +
        'icon ' +
        'name ' +
        'headerImg ' +
        'thumbnail ' +
        'nameIco ' +
        'nameTokenIco ' +
        'icoAddress ' +
        'addressTokenIco ' +
        'fundraiseGoal ' +
        'rate ' +
        'limitBuyingPerUser ' +
        'onChain ' +
        'onChainId ' +
        'stableCoin ' +
        'chainId ' +
        'saleEnd ' +
        'saleStart ' +
        'roundPaid ' +
        'addressTokenStableCoin ' +
        'isSwapToken ' +
        'isRefund ' +
        'isPublish ' +
        'symbolStableCoin',
      populate: [{
        path: 'onChainId',
        select: 'name chainId'
      }, {
        path: "stableCoin",
        select: "image symbol addressCoin"
      }]
    }).lean()

    if (!result) {
      throw 'Ico transaction detail is not found.'
    }

    const dateTime = new Date().getTime()
    let setDataWithdrawAmount = {
      canClaim: false,
      canWithdraw: 0,
      numberOfTime: 0,
      theTimes: 0
    }

    const getData = await getMyIcoFromRedis(result._id, result.profile, result.ico.icoAddress, data.address)
    const roundPaid = result.ico.roundPaid
    const countRoundPaid = roundPaid.length
    let dateInterval
    for (let index = 0; index < countRoundPaid; index++) {
      dateInterval = new Date(roundPaid[index].interval).getTime()
      result.ico.roundPaid[index].interval = dateInterval
    }
    for (let i = 0; i < countRoundPaid; i++) {
      if (dateInterval < dateTime) {
        if (getData.withdrawnAmount == 0) {
          setDataWithdrawAmount.canClaim = true
          setDataWithdrawAmount.theTimes = 0
          break
        } else if (getData.withdrawnAmount >= getData.canWithdraw) {
          setDataWithdrawAmount.canClaim = false
          setDataWithdrawAmount.theTimes = countRoundPaid
        } else {
          setDataWithdrawAmount.canClaim = true
          setDataWithdrawAmount.theTimes = i + 1
          break
        }
      } else {
        setDataWithdrawAmount.canClaim = false
        setDataWithdrawAmount.theTimes = 0
      }
    }
    setDataWithdrawAmount.numberOfTime = countRoundPaid
    setDataWithdrawAmount.canWithdraw = getData.canWithdraw
    result.createdAt = new Date(result.createdAt).getTime()
    result.updatedAt = new Date(result.updatedAt).getTime()

    result.ico = {
      ...result.ico,
      chainId: result.ico.onChainId ? result.ico.onChainId.chainId : result.ico.chainId,
      onChain: result.ico.onChainId ? result.ico.onChainId.name : result.ico.onChain,
      onChainId: result.ico.onChainId ? result.ico.onChainId._id : '',
      addressTokenStableCoin: result.ico.stableCoin ? result.ico.stableCoin.addressCoin : result.ico.addressTokenStableCoin,
      symbolStableCoin: result.ico.stableCoin ? result.ico.stableCoin.symbol : result.ico.symbolStableCoin,
      imageStableCoin: result.ico.stableCoin ? result.ico.stableCoin.image : null,
      stableCoin: result.ico.stableCoin ? result.ico.stableCoin._id : '',
      saleEnd: new Date(result.ico.saleEnd).getTime(),
      saleStart: new Date(result.ico.saleStart).getTime()
    }

    result = {
      ...result,
      ...getData,
      ...setDataWithdrawAmount
    }

    return {
      data: result ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listEndPaidIco = async (data: IListEndPaidIco) => {
  try {
    let query: IListEndPaidQuery = {}
    let page = 0
    if (!await checkSortList(data.sort)) {
      throw `Sort is wrong`
    }

    let sort = data.sortAsc ? JSON.parse('{"' + data.sort + '":1}') : JSON.parse('{"' + data.sort + '":-1}')
    const currentTime = new Date()
    query.saleEnd = { $lte: currentTime }
    query.isPublish = true
    query.active = true

    if (
      data &&
      data.search
    ) {
      query.$or = [{
        nameIco: { '$regex': await prepareQuery(data.search), '$options': 'i' }
      }, {
        nameTokenIco: { '$regex': await prepareQuery(data.search), '$options': 'i' }
      }]
    }
    if (
      data &&
      data.tags
    ) {
      const tags = data.tags.replace(/ /g, '').split(',')
      const arrayTags = data.tags.split(',')
      if (!await checkTags(arrayTags)) {
        throw `Tags is wrong`
      }
      query.tags = { $in: tags }
    }

    let queryOnChain: any = [{
      "$lookup":
      {
        "from": "chains",
        "localField": "onChainId",
        "foreignField": "_id",
        "as": "onChainId"
      },
    },
    { "$unwind": { "path": "$onChainId", "preserveNullAndEmptyArrays": true } }
    ]
    if (
      data &&
      data.onChain
    ) {
      queryOnChain.push({
        $match: {
          $or: [{
            'onChainId.name': { '$regex': data.onChain, '$options': 'i' }
          }, {
            onChain: { '$regex': data.onChain, '$options': 'i' }
          }]
        }
      })
    }

    if (
      data &&
      data.page
    ) {
      page = data.page
    }
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const totalIco = await IcoModel.aggregate([
      {
        $match: query
      },
      ...queryOnChain,
      {
        $count: "total"
      }
    ])
    const count = totalIco.length > 0 ? totalIco[0].total : 0
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    const result = await IcoModel.aggregate([
      {
        $match: query
      },
      ...queryOnChain,
      {
        "$lookup":
        {
          "from": "stablecoins",
          "localField": "stableCoin",
          "foreignField": "_id",
          "as": "stableCoin"
        },
      },
      { "$unwind": { "path": "$stableCoin", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "icotransactions",
          "localField": "_id",
          "foreignField": "ico",
          "pipeline": [
            {
              "$group": {
                _id: "$profile",
              }
            }, {
              $count: "total"
            },
          ],
          "as": "totalParticipant"
        },
      },
      { "$unwind": { "path": "$totalParticipant", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "icotransactions",
          "localField": "_id",
          "foreignField": "ico",
          "pipeline": [
            {
              "$group": {
                _id: null,
                "total": {
                  $sum: "$amountUSD"
                }
              }
            }
          ],
          "as": "totalAmount"
        },
      },
      { "$unwind": { "path": "$totalAmount", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "icotemps",
          "localField": "icoTemp",
          "foreignField": "_id",
          pipeline: [
            {
              $project: {
                icoAddress: 1,
                isSubscript: 1
              }
            }
          ],
          "as": "icoTemp"
        },
      },
      { "$unwind": { "path": "$icoTemp", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          icon: '$icon',
          thumbnail: '$thumbnail',
          nameIco: '$nameIco',
          nameTokenIco: '$nameTokenIco',
          symbol: '$symbol',
          fundraiseGoal: '$fundraiseGoal',
          tags: '$tags',
          saleEnd: {
            $toLong: '$saleEnd'
          },
          rate: '$rate',
          limitBuyingPerUser: '$limitBuyingPerUser',
          saleStart: {
            $toLong: '$saleStart'
          },
          roundPaid: '$roundPaid',
          icoTemp: '$icoTemp',
          icoAddress: '$icoAddress',
          totalParticipant: {
            $ifNull: ["$totalParticipant.total", 0]
          },
          totalStableCoin: {
            $ifNull: ["$totalAmount.total", 0]
          },
          isSwapToken: {
            $ifNull: ["$isSwapToken", false]
          },
          isPublish: {
            $ifNull: ["$isPublish", false]
          },
          addressTokenStableCoin: {
            $ifNull: ["$stableCoin.addressCoin", "$addressTokenStableCoin"]
          },
          symbolStableCoin: {
            $ifNull: ["$stableCoin.symbol", "$symbolStableCoin"]
          },
          imageStableCoin: {
            $ifNull: ["$stableCoin.image", null]
          },
          stableCoin: {
            $ifNull: ["$stableCoin._id", ""]
          },
          onChainId: {
            $ifNull: ["$onChainId._id", '']
          },
          onChain: {
            $ifNull: ["$onChainId.name", "$onChain"]
          },
          chainId: {
            $ifNull: ["$onChainId.chainId", "$chainId"]
          },
          createdAt: "$createdAt",
          updatedAt: "$updatedAt",
        }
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
    ])

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getSumEndPaidIco = async () => {
  try {
    const currentTime = new Date()
    const result: any = await IcoModel.aggregate([
      {
        $match: {
          saleEnd: { $lte: currentTime },
          active: true,
          isPublish: true
        }
      }, {
        "$lookup":
        {
          "from": "icotransactions",
          "localField": "_id",
          "foreignField": "ico",
          "pipeline": [
            {
              "$group": {
                _id: "$profile",
              }
            }, {
              $count: "total"
            },
          ],
          "as": "totalParticipant"
        },
      },
      { "$unwind": { "path": "$totalParticipant", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "icotransactions",
          "localField": "_id",
          "foreignField": "ico",
          "pipeline": [
            {
              "$group": {
                _id: null,
                "total": {
                  $sum: "$amountUSD"
                }
              }
            }
          ],
          "as": "totalAmount"
        },
      },
      { "$unwind": { "path": "$totalAmount", "preserveNullAndEmptyArrays": true } },
      {
        $group:
        {
          _id: null,
          uniqueParticipants: { $sum: "$totalParticipant.total" },
          raisedCapital: { $sum: "$totalAmount.total" },
          fundedProject: { $sum: 1 },
        }
      },
      {
        $project: {
          _id: 0,
          fundedProject: {
            $ifNull: ["$fundedProject", 0]
          },
          uniqueParticipants: {
            $ifNull: ["$uniqueParticipants", 0]
          },
          raisedCapital: {
            $ifNull: ["$raisedCapital", 0]
          }
        }
      },
    ]
    )
    return {
      data: result[0]
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const refundIco = async (data: IRefundIco) => {
  try {
    const profileInfo = await ProfileModel.findOne({ address: data.address })
    if (!profileInfo) {
      throw `Profile not found.`
    }
    const dateTime = new Date().getTime()

    const foundIcoDetail = await IcoModel.aggregate([{
      $match: {
        _id: ObjectId(data.icoId.toString())
      }
    }, {
      "$lookup":
      {
        "from": "stablecoins",
        "localField": "stableCoin",
        "foreignField": "_id",
        "pipeline": [{
          $project: {
            image: 1,
            symbol: 1,
            addressCoin: 1
          }
        }],
        "as": "stableCoin"
      },
    },
    { "$unwind": { "path": "$stableCoin", "preserveNullAndEmptyArrays": true } },
    ])

    // Get rpc fatest
    let chainDataId = foundIcoDetail[0].onChainId
    const onChain = foundIcoDetail[0].onChain
    if (!chainDataId && onChain) {
      chainDataId = await findChainIdByName(onChain)
    }
    const rpcFasterData = await getRpcFaster(chainDataId)
    foundIcoDetail[0].chain = rpcFasterData

    const foundIco = foundIcoDetail.length > 0 ? foundIcoDetail[0] : null

    if (!foundIco) {
      throw `Ico is not found`
    }

    const refundIcoResult = await IcoTransactionModel.updateMany({
      ico: data.icoId,
      profile: profileInfo._id,
      active: true
    },
      {
        isRefund: true,
        updatedAt: dateTime
      })

    return {
      data: {
        ico: data.icoId,
        success: refundIcoResult.ok ? true : false,
        chain: foundIco.chain
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  detailIco,
  listIco,
  saveIcoTransaction,
  myListIco,
  myDetailIco,
  listEndPaidIco,
  getSumEndPaidIco,
  refundIco
}