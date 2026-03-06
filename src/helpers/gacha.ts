import Web3 from 'web3'
import GachaItemSetModel from "../models/gachaItemSet"
import GachaModel from "../models/gacha"
import FeeModel from "../models/fee"
import StableCoinModel from "../models/stableCoin"
import {
  redisClient,
  promisify
} from "../helpers/redisClient"
import {
  IS_SC_STATUS
} from "../consts/gacha"
import {
  GACHA
} from "../consts/fee"
import {
  setTokenInfo
} from '../helpers/contract/gacha'
import {
  loggerInfoServiceNoDiscord
} from "../middlewares/log"
import {
  getGachaponFeatureId
} from '../helpers/feature'
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const updateItemSetIndex = async (gachaId, inputIndex) => {
  try {
    //Find itemSet
    const tempItemSetResult = await GachaItemSetModel
      .find({
        gacha: gachaId,
        index: {
          $gt: inputIndex
        }
      })
      .sort({ index: 1 })
      .select({ index: 1 })
      .lean()

    const date = new Date()
    // Variable for re-index
    if (tempItemSetResult.length > 0) {
      const updateBulk = GachaItemSetModel.collection.initializeUnorderedBulkOp()
      for (let i = 0; i < tempItemSetResult.length; i++) {
        // increase index by i
        updateBulk.find({ _id: ObjectId(tempItemSetResult[i]._id) }).updateOne({ $set: { index: inputIndex + i, updatedAt: date } });
      }
      await updateBulk.execute();
    }
    return true
  } catch (error) {
    throw error
  }
}

const getGachaFromRedis = async () => {
  try {
    let result = []
    const getAsync = promisify(redisClient.get).bind(redisClient)
    const redisGachaList = await getAsync('gacha_list')
    if (redisGachaList === null) {
      //Fetch gacha list
      result = await getGachaList()
      //Set redis for gacha list
      const setAsync = promisify(redisClient.setex).bind(redisClient)
      await setAsync('gacha_list', 30, JSON.stringify(result))
      loggerInfoServiceNoDiscord(
        'SET ' + 'gacha_list success',
        'RADIS'
      )
    } else {
      result = JSON.parse(redisGachaList)
    }
    return result
  }
  catch {
    return []
  }
}
const getGachaList = async () => {
  try {

    //Fetch gacha from DB.
    return await GachaModel.aggregate([{
      $match: {
        active: true,
        isDelete: false,
        isScCreate: IS_SC_STATUS[2],
        items: { $exists: true, $not: { $size: 0 } },
        isPriceLower: false,
        isUnsupportedToken: false
      }
    },
    {
      "$lookup":
      {
        "from": "stablecoins",
        "localField": "currency",
        "foreignField": "_id",
        "pipeline": [{
          "$lookup":
          {
            "from": "chains",
            "localField": "chain",
            "foreignField": "_id",
            "as": "chain"
          },
        },
        { "$unwind": { "path": "$chain" } }
        ],
        "as": "currency"
      }
    },
    { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
    {
      "$lookup":
      {
        "from": "gachaitemsets",
        "localField": "items",
        "foreignField": "_id",
        "as": "items",
        "pipeline": [
          {
            "$match": {
              active: true,
              isScAdd: IS_SC_STATUS[2],
              isScRemove: {
                $ne: IS_SC_STATUS[2]
              }
            }
          },
          {
            $lookup: {
              from: "gachaitems",
              localField: "items",
              foreignField: "_id",
              as: "items",
              "pipeline": [
                { "$match": { active: true } },
                {
                  $project: {
                    itemAddress: 1,
                    itemTokenId: 1,
                    itemAmount: 1,
                    nftType: 1,
                    description: 1,
                    external_url: 1,
                    name: 1,
                    attributes: 1
                  }
                },
              ],
            }
          },
          {
            $project: {
              items: 1,
              txHashAdd: 1,
              txHashRemove: 1,
              isScAdd: 1,
              isScRemove: 1
            }
          },
        ],
      }
    }, {
      "$addFields": {
        "totalItem": {
          $size: "$items"
        },
      }
    },
    {
      $match: {
        $expr: { $lt: ["$soldCount", "$totalItem"] }
      }
    },
    {
      $project: {
        _id: 1,
        contractGachaId: 1,
        items: 1,
        active: 1,
        status: 1,
        price: 1,
        chain: {
          name: { $ifNull: ["$currency.chain.name", null] },
          image: { $ifNull: ["$currency.chain.image", null] },
        },
        currency: {
          id: "$currency._id",
          name: { $ifNull: ["$currency.currencyName", null] },
          symbol: { $ifNull: ["$currency.symbol", null] },
        },
        txHash: 1,
        isScCreate: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
        profile: 1,
        gachaName: 1,
        description: 1,
        bannerImg: 1,
        thumbnail: 1,
      }
    }
    ])
  }
  catch {
    return []
  }
}
const verifyCurrencyAndPrice = async (currency: string, price: number) => {
  //Get feature'id
  const featureId = await getGachaponFeatureId()
  if (!featureId) {
    return {
      status: false,
      message: `This feature is not supported yet.`
    }
  }

  //Get token's address
  const foundToken = await StableCoinModel.findOne({
    _id: currency,
    feature: featureId,
    isActive: true
  })
    .select({
      addressCoin: 1
    }).lean()

  if (!foundToken) {
    return {
      status: false,
      message: `This currency is not supported yet.`
    }
  }

  const foundFee = await FeeModel.findOne({
    feature: GACHA.FEATURE,
    subService: GACHA.PRICE_FEES_PERCENTAGE,
    token: currency
  })
    .select({
      _id: 1,
      minPrice: 1
    }).lean()

  if (!foundFee) {
    return {
      status: false,
      message: `This currency's fee is not supported yet.`
    }
  }

  const priceWei: any = Web3.utils.toWei(price.toString(), 'ether')
  const minPriceWei: any = Web3.utils.toWei(foundFee.minPrice.toString(), 'ether')
  const minPriceBn: any = Web3.utils.toBN(minPriceWei)

  const diffBalance = Web3.utils.toBN(priceWei).cmp(minPriceBn)
  if (diffBalance == -1) {
    return {
      status: false,
      message: `Price must be greater than min price.`
    }
  }

  return {
    status: true,
    message: null
  }
}
const updateTokenInfo = async (tokenId, addressCoin, status) => {
  try {
    //Find fee
    const foundFee = await FeeModel.findOne({
      feature: GACHA.FEATURE,
      subService: GACHA.PRICE_FEES_PERCENTAGE,
      token: tokenId
    }).select({
      fee: 1,
      minPrice: 1
    }).lean()

    //Don't used in fee.
    if (!foundFee) {
      return
    }
    //Update to SC
    const isSuccess: any = await setTokenInfo(
      addressCoin,
      foundFee.fee,
      0,
      foundFee.minPrice,
      status
    )

    if (isSuccess) {
      if (isSuccess.status !== true) {
        throw `Smart contract ERROR! Status is not success`
      }
    } else {
      throw `Smart contract ERROR!`
    }

    await FeeModel.findOneAndUpdate({
      _id: foundFee._id
    }, {
      isActive: status,
      isUnsupportedToken: true,
      updatedAt: new Date()
    })

    await GachaModel.updateMany({
      currency: tokenId,
      isUnsupportedToken: false
    }, {
      isUnsupportedToken: true,
      updatedAt: new Date()
    })
  }
  catch (error) {
    throw error
  }
}

export {
  updateItemSetIndex,
  getGachaFromRedis,
  verifyCurrencyAndPrice,
  updateTokenInfo
}
