import {
  ICreateGacha,
  ICreateGachaItem,
  ICreateGachaItems,
  IAddGachaItemSet,
  IRemoveGacha,
  IRemoveGachaItemSet,
  IListGacha,
  IQuery,
  ICreateGachaPurchase,
  IClaimGachaItemSet,
  IDetailGacha,
  IOwnerDetailGacha,
  IListBoughtGacha,
  IUpdateGacha,
  IListOwnerGacha,
  IActiveGacha,
  IEditTitleItemSet,
  IGachaPurchaseDetail,
  IDeleteGacha,
  IListItemSetByGachaId,
  IListItemSet
} from "../types/gacha"
import mongoose from "mongoose"
const getObjectId = () => new mongoose.Types.ObjectId()
import ProfileModel from '../models/profile'
import GachaItemSetModel from '../models/gachaItemSet'
import GachaItemModel from '../models/gachaItem'
import GachaModel from '../models/gacha'
import StableCoinModel from '../models/stableCoin'
import GachaItemContractModel from '../models/gachaItemContract'
import { setGachaList, setGachaDetail, setGachaPurchase, hasBlockId, checkNftType, checkFilterBy } from '../utils/gacha'
import {
  getGachaCreated,
  getGachaRequestId,
  getClaimItems,
  removeGachaItem,
  getFromRequestIdList,
  getGachaponItems,
  getGachaponItemsList,
  getGachaponInfo,
  getGachaQuality
} from '../helpers/contract/gacha'
import {
  verifyCurrencyAndPrice
} from '../helpers/gacha'
import GachaPurchaseModel from "../models/gachaPurchase"
import {
  IS_SC_STATUS,
  NFT_TYPE,
  ITEMS_LIMIT,
  ITEMSET_FILTER_BY,
  DISPLAY_STATUS,
  SORTLISTTYPE
} from "../consts/gacha"
import { getBalanceVault } from "../services/balanceVault"
import { validateGacha } from "../helpers/validateFunctionError";
import { updateItemSetIndex, getGachaFromRedis } from "../helpers/gacha"
import {
  prepareQuery
} from "../helpers/query"
import { pagination } from "../utils/array"
const ObjectId = mongoose.Types.ObjectId

const createGacha = async (data: ICreateGacha) => {

  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }

    const getTotalItems = data.items.reduce((accumulate, itemSet) => accumulate + itemSet.items.length, 0)
    if (getTotalItems > ITEMS_LIMIT) {
      throw 'All items open to the public may not exceed 100 items per transaction.'
    }

    // Verify currency is supported and price greater than minPrice.
    const validPrice = await verifyCurrencyAndPrice(data.currency, data.price)
    if (!validPrice.status) {
      throw validPrice.message
    }
    const dateTime = new Date().getTime()

    let itemArr = []
    let itemSetArr = []

    const gachaId = getObjectId()
    for (let itemSetIndex = 0; itemSetIndex < data.items.length; itemSetIndex++) {
      const itemSet = data.items[itemSetIndex].items
      const itemsId = getObjectId()
      let subItem = []
      for (let itemIndex = 0; itemIndex < itemSet.length; itemIndex++) {
        const itemId = getObjectId()
        const item = itemSet[itemIndex]
        subItem.push(itemId)
        itemArr.push({
          // Contract structure
          _id: itemId,
          itemAddress: item.itemAddress,
          itemTokenId: item.itemTokenId,
          itemAmount: item.itemAmount,
          nftType: item.nftType,
          image: item.image,
          description: item.description,
          external_url: item.external_url,
          name: item.name,
          attributes: item.attributes,
          // Additional structure
          profile: profileData._id,
          gacha: gachaId,
          index: itemIndex + 1,
          createdAt: dateTime,
          updatedAt: dateTime
        })
      }
      itemSetArr.push({
        _id: itemsId,
        items: subItem,
        profile: profileData._id,
        gacha: gachaId,
        index: itemSetIndex + 1,
        claimStatus: false,
        title: data.items[itemSetIndex].title,
        createdAt: dateTime,
        updatedAt: dateTime
      })

    }

    //Insert item
    if (itemArr.length > 0) {
      await GachaItemModel.insertMany(itemArr)
    }

    //Insert items
    if (itemSetArr.length > 0) {
      await GachaItemSetModel.insertMany(itemSetArr)
    }


    const newGacha: any = new GachaModel({
      _id: gachaId,
      profile: profileData._id,
      items: itemSetArr.map(item => item._id),
      // contractGachaId: contractGachaId,
      gachaName: data.gachaName,
      description: data.description,
      bannerImg: data.bannerImg,
      thumbnail: data.thumbnail,
      price: data.price,
      currency: data.currency,
      status: data.status,
      active: data.active,
      txHash: data.txHash,
      isScCreate: data.txHash ? IS_SC_STATUS[0] : IS_SC_STATUS[3],
      createdAt: dateTime,
      updatedAt: dateTime
    })

    await newGacha.save()

    const foundNewGacha = await GachaModel.aggregate([{
      $match: {
        _id: newGacha._id
      }
    }, {
      "$lookup":
      {
        "from": "stablecoins",
        "localField": "currency",
        "foreignField": "_id",
        "pipeline": [
          {
            $lookup: {
              "from": "chains",
              "localField": "chain",
              "foreignField": "_id",
              "as": "chain"
            },
          },
          { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
        ],
        "as": "currency",
      },
    },
    { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
    {
      $project: {
        contractGachaId: "$contractGachaId",
        items: "$items",
        active: "$active",
        status: "$status",
        price: "$price",
        isDelete: "$isDelete",
        txHash: "$txHash",
        isScCreate: "$isScCreate",
        soldCount: "$soldCount",
        createdAt: "$createdAt",
        updatedAt: "$updatedAt",
        _id: "$_id",
        profile: "$profile",
        gachaName: "$gachaName",
        description: "$description",
        bannerImg: "$bannerImg",
        thumbnail: "$thumbnail",
        chain: {
          name: { $ifNull: ["$currency.chain.name", null] },
          image: { $ifNull: ["$currency.chain.image", null] }
        },
        currency: {
          name: { $ifNull: ["$currency.currencyName", null] },
          id: { $ifNull: ["$currency._id", null] }
        },
      }
    }])

    return {
      data: foundNewGacha
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const addGachaItemSet = async (data: IAddGachaItemSet) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }

    const gachaData = await GachaModel.findOne({
      _id: data.gachaId,
      profile: profileData._id,
      isDelete: false
    }).select({
      items: 1,
      contractGachaId: 1,
      txHash: 1,
    }).populate({
      path: 'items',
      select: { index: 1, totalItem: { "$size": '$items' } }
    }).lean()
    if (!gachaData) {
      throw `Gacha is not found`
    }
    const getTotalItems = gachaData.items.reduce((accumulate, itemSet) => accumulate + itemSet.totalItem, 0)
    const getTotalNewItems = data.items.reduce((accumulate, itemSet) => accumulate + itemSet.items.length, 0)
    let nextIndex = 1
    if (gachaData.contractGachaId !== null || gachaData.txHash != null) {
      if (getTotalNewItems > ITEMS_LIMIT) {
        throw 'All items open to the public may not exceed 100 items per transaction.'
      }
      const maxItemSetIndex = await GachaItemSetModel.find({ gacha: gachaData._id }).sort({ index: -1 }).limit(1).lean()
      if (maxItemSetIndex.length > 0) {
        nextIndex = maxItemSetIndex[0].index + 1
      }
    } else {
      if (getTotalNewItems + getTotalItems > ITEMS_LIMIT) {
        throw 'All items open to the public may not exceed 100 items per transaction.'
      }
      if (gachaData.items.length > 0) {
        nextIndex = gachaData.items[gachaData.items.length - 1].index + 1
      }
    }

    const dateTime = new Date().getTime()

    let itemArr = []
    let itemSetArr = []

    for (let itemSetIndex = 0; itemSetIndex < data.items.length; itemSetIndex++) {
      if (data.items[itemSetIndex].itemsetId != undefined || data.items[itemSetIndex].itemsetId != null) {
        const itemSetInfo = await GachaItemSetModel.findOne({ _id: data.items[itemSetIndex].itemsetId }).select({ _id: 1, items: 1 }).lean()
        await GachaItemModel.deleteMany({ _id: { $in: itemSetInfo ? itemSetInfo.items : [] } })
        await GachaItemSetModel.deleteOne({ _id: ObjectId(data.items[itemSetIndex].itemsetId) })
        await GachaModel.findByIdAndUpdate(
          gachaData._id,
          {
            $pull: {
              items: ObjectId(data.items[itemSetIndex].itemsetId),
            },
            updatedAt: dateTime
          }, {
          returnOriginal: false
        })
      }
      const itemSet = data.items[itemSetIndex].items
      const itemsId = getObjectId()
      let subItem = []
      for (let itemIndex = 0; itemIndex < itemSet.length; itemIndex++) {
        const itemId = getObjectId()
        const item = itemSet[itemIndex]
        subItem.push(itemId)
        itemArr.push({
          // Contract structure
          _id: itemId,
          itemAddress: item.itemAddress,
          itemTokenId: item.itemTokenId,
          itemAmount: item.itemAmount,
          nftType: item.nftType,
          image: item.image,
          description: item.description,
          external_url: item.external_url,
          name: item.name,
          attributes: item.attributes,
          // Additional structure
          profile: profileData._id,
          gacha: gachaData._id,
          index: itemIndex + 1,
          txHashAdd: data.txHashAdd,
          isScAdd: data.txHashAdd ? IS_SC_STATUS[0] : IS_SC_STATUS[3],
          createdAt: dateTime,
          updatedAt: dateTime
        })
      }
      itemSetArr.push({
        _id: data.items[itemSetIndex].itemsetId ? ObjectId(data.items[itemSetIndex].itemsetId) : itemsId,
        items: subItem,
        profile: profileData._id,
        gacha: gachaData._id,
        index: nextIndex + itemSetIndex,
        title: data.items[itemSetIndex].title,
        txHashAdd: data.txHashAdd,
        isScAdd: data.txHashAdd ? IS_SC_STATUS[0] : IS_SC_STATUS[3],
        claimStatus: false,
        createdAt: dateTime,
        updatedAt: dateTime
      })

    }

    //Insert item
    if (itemArr.length > 0) {
      await GachaItemModel.insertMany(itemArr)
    }

    //Insert items
    if (itemSetArr.length > 0) {
      await GachaItemSetModel.insertMany(itemSetArr)
    }

    const updateGacha = await GachaModel.findByIdAndUpdate(
      gachaData._id,
      {
        $push: {
          items: itemSetArr,
        },
        updatedAt: dateTime
      }, {
      returnOriginal: false
    }).populate({
      path: 'currency',
      select: { _id: 0, id: "$_id", name: "$currencyName" }
    })

    return {
      data: updateGacha
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const removeGachaItemSet = async (data: IRemoveGachaItemSet) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `Profile is not found`
    }

    const gachaData = await GachaModel.findOne({ _id: data.gachaId, profile: profileData._id }).select({ items: 1, contractGachaId: 1, isScCreate: 1, txHash: 1 }).lean()
    if (!gachaData) {
      throw `Gacha is not found`
    }

    // Find ItemSet
    const foundItemSet = await GachaItemSetModel.findOne({
      _id: data.itemSetId,
      gacha: data.gachaId
    }).select({
      items: 1,
      contractGachaId: 1,
      index: 1
    }).lean()

    if (!foundItemSet) {
      throw `Can't remove item at this index.`
    }

    const dateTime = new Date().getTime()

    // Update items in itemset.

    if (foundItemSet && foundItemSet.items.length > 0) {
      //already create on contract
      if (gachaData.contractGachaId !== null || gachaData.txHash !== null) {
        await GachaItemModel.updateMany({
          _id: {
            $in: foundItemSet.items
          }
        }, {
          txHashRemove: data.txHashRemove,
          isScRemove: IS_SC_STATUS[0],
          updatedAt: dateTime
        });

        //Update itemset
        await GachaItemSetModel.findOneAndUpdate({
          _id: foundItemSet._id,
        }, {
          txHashRemove: data.txHashRemove,
          isScRemove: IS_SC_STATUS[0],
          updatedAt: dateTime
        })
      }
      else {
        //delete item
        await GachaItemModel.deleteMany({
          _id: {
            $in: foundItemSet.items
          }
        });

        //delete itemset
        await GachaItemSetModel.deleteOne({
          _id: foundItemSet._id,
        })


        await GachaModel.findOneAndUpdate({
          _id: gachaData._id,
        }, {
          $pull: {
            items: foundItemSet._id,
          },
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })

        //sort ItemSet
        await updateItemSetIndex(gachaData._id, foundItemSet.index)

      }
    }

    //Update gacha.
    const updatedGacha = await GachaModel.findOneAndUpdate({
      _id: gachaData._id,
    }, {
      updatedAt: dateTime
    }, {
      returnOriginal: false
    }).populate({
      path: 'currency',
      select: { _id: 0, id: "$_id", name: "$currencyName" }
    })

    return {
      data: updatedGacha
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listGacha = async (data: IListGacha) => {
  try {
    //Set default sort
    const sort = data.sort || SORTLISTTYPE[0]

    //Fetch gacha from redis
    let gachaList = await getGachaFromRedis()

    //Filter name.
    if (data.gachaName) {
      const searchPattern = new RegExp(await prepareQuery(data.gachaName), 'i')
      gachaList = gachaList.filter(item =>
        searchPattern.test(item.gachaName))
    }

    //Sort
    switch (sort) {
      case SORTLISTTYPE[1]:
        gachaList.sort((a, b) => (data.sortAsc ?
          a[data.sort].toLowerCase().localeCompare(b[data.sort].toLowerCase())
          : b[data.sort].toLowerCase().localeCompare(a[data.sort].toLowerCase())));
        break;
      default:
        gachaList.sort((a, b) => (data.sortAsc ? a[data.sort] - b[data.sort] : b[data.sort] - a[data.sort]));
        break;
    }

    //Pagination
    const result = await pagination(gachaList, data.limit, data.page)

    return result

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createGachaPurchase = async (data: ICreateGachaPurchase) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }
    const dateTime = new Date().getTime()

    const foundGacha = await GachaModel.findOne({
      _id: data.gachaId,
      isDelete: false,
      isPriceLower: false,
      isUnsupportedToken: false
    }).populate({
      path: 'currency',
      select: 'currencyName image',
      populate: [{
        path: 'chain',
        select: 'name image '
      }]
    }).select({
      contractGachaId: 1,
      price: 1,
      currency: 1
    }).lean()

    if (!foundGacha) {
      throw `Can't find gachapon.`
    }
    let contractRequestId: any = 0
    // if (process.env.GACHAPON_ADDRESS !== "") {
    //   contractRequestId = await getGachaRequestId(profileData.address, data.block, foundGacha.contractGachaId)
    // }

    const newGachaPurchase: any = new GachaPurchaseModel({
      chain: foundGacha.currency?.chain?.name || null,
      currency: foundGacha.currency?.currencyName || null,
      profile: profileData._id,
      gacha: data.gachaId,
      claimStatus: false,
      price: foundGacha.price,
      requestId: contractRequestId,
      txHash: data.txHash,
      isScBuy: IS_SC_STATUS[0],
      createdAt: dateTime,
      updatedAt: dateTime
    })
    const returnData = await newGachaPurchase.save()

    await GachaModel.findOneAndUpdate({
      _id: foundGacha._id
    }, {
      $inc: {
        soldCount: 1
      },
      updatedAt: dateTime
    })

    return {
      data: returnData
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const claimGachaItemSet = async (data: IClaimGachaItemSet) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }
    const dateTime = new Date().getTime()

    const foundGacha = await GachaModel.findOne({
      _id: data.gachaId
    }).select({
      contractGachaId: 1,
    })
    if (!foundGacha) {
      throw `Can't find gachapon.`
    }

    const foundGachaPurchase = await GachaPurchaseModel.findOne({
      gacha: data.gachaId,
      requestId: data.requestId,
      profile: profileData._id,
      claimStatus: false
    }).select({
      requestId: 1,
    })
    if (!foundGachaPurchase) {
      throw `Can't find purchase history.`
    }

    let gachaItemDetail: any = {
      gachaId: null,
      itemsId: 1
    }
    if (process.env.GACHAPON_ADDRESS !== "") {
      gachaItemDetail = await getClaimItems(data.requestId, foundGacha.contractGachaId, data.address)

      if (!gachaItemDetail) {
        throw `Can't find claim's detail on smartcontract.`
      }
    }

    const updateGachaItemSet: any = await GachaItemSetModel.findOneAndUpdate({
      gacha: data.gachaId,
      index: +gachaItemDetail.itemsId
    }, {
      claimBy: profileData._id,
      claimStatus: true,
      requestId: data.requestId,
      updatedAt: dateTime
    }, {
      returnOriginal: false
    })

    await GachaPurchaseModel.findOneAndUpdate({
      _id: foundGachaPurchase._id
    }, {
      items: updateGachaItemSet._id,
      claimStatus: true,
      txHash: data.txHash,
      updatedAt: dateTime
    })

    return {
      data: updateGachaItemSet
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const gachaDetail = async (data: IDetailGacha) => {
  try {

    let profileIdForQuery = null
    if (data.address) {
      // Find user
      const profileDetail = await ProfileModel.findOne({ address: data.address }).lean()
      if (!profileDetail) {
        throw `User with public address is not found`
      }
      profileIdForQuery = profileDetail._id
    }
    //Get gacha detail
    const gachaDetail = await GachaModel
      .findOne({
        _id: data.gachaId,
        active: true,
        isDelete: false,
        items: {
          $exists: true,
          $not: {
            $size: 0
          }
        },
        isScCreate: IS_SC_STATUS[2],
        isPriceLower: false,
        isUnsupportedToken: false
      })
      .populate({
        path: 'items',
        match: {
          active: true,
          isScAdd: IS_SC_STATUS[2],
          isScRemove: {
            $ne: IS_SC_STATUS[2]
          }
        }
      })
      .populate({
        path: 'currency',
        select: 'currencyName symbol addressCoin image',
        populate: [{
          path: 'chain',
          select: 'name image '
        }]
      })
      .select({
        status: 1,
        _id: 1,
        contractGachaId: 1,
        active: 1,
        price: 1,
        txHash: 1,
        isScCreate: 1,
        profile: 1,
        gachaName: 1,
        description: 1,
        bannerImg: 1,
        thumbnail: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
        soldCount: {
          $ifNull: ["$soldCount", 0]
        },
        currency: 1,
        totalItem: { $size: "$items" }
      })
      .lean()

    if (!gachaDetail || gachaDetail.totalItem === 0 || gachaDetail.totalItem <= gachaDetail.soldCount) {
      throw `Can't find gacha.`
    }

    gachaDetail.chain = gachaDetail.currency?.chain ? {
      name: gachaDetail.currency.chain.name,
      image: gachaDetail.currency.chain.image
    } : null
    gachaDetail.currency = gachaDetail.currency ? {
      name: gachaDetail.currency.currencyName,
      symbol: gachaDetail.currency.symbol,
      address: gachaDetail.currency.addressCoin,
      id: gachaDetail.currency._id
    } : null

    //If token is valid, find unclaim itemSet
    let getGachaPurchase = []
    if (profileIdForQuery) {
      getGachaPurchase = await GachaPurchaseModel.find({
        gacha: gachaDetail._id,
        profile: profileIdForQuery
      })
        .sort({ createdAt: -1 })
        .limit(1)
        .populate({
          path: 'items',
          match: {
            active: true,
            isScAdd: IS_SC_STATUS[2],
            isScRemove: {
              $ne: IS_SC_STATUS[2]
            }
          },
          select: 'items claimBy claimStatus index title',
          populate: [{
            path: 'items',
            match: {
              active: true
            },
            select: 'itemAddress itemTokenId itemAmount nftType index image description external_url name attributes'
          }, {
            path: 'claimBy',
            select: 'name'
          },
          ]
        })
        .lean()

      if (getGachaPurchase.length > 0) {
        if (getGachaPurchase[0].claimStatus || getGachaPurchase[0].isScBuy != IS_SC_STATUS[2]) {
          getGachaPurchase[0].claimable = false
        } else {
          getGachaPurchase[0].claimable = false
          const getItemFromRequestId = await getFromRequestIdList(gachaDetail.contractGachaId, [getGachaPurchase[0].requestId])
          if (getItemFromRequestId && +getItemFromRequestId[0].itemsId !== 0) {
            const foundItemSetData = await GachaItemSetModel.findOne({
              gacha: gachaDetail._id,
              itemsId: +getItemFromRequestId[0].itemsId,
              isScAdd: IS_SC_STATUS[2],
              isScRemove: {
                $ne: IS_SC_STATUS[2]
              }
            }).populate({
              path: 'items',
              match: {
                active: true
              },
              select: 'itemAddress itemTokenId itemAmount nftType index image description external_url name attributes'
            }).lean()
            if (foundItemSetData) {
              getGachaPurchase[0].items = foundItemSetData
              getGachaPurchase[0].claimable = true
            }
          }
        }
      }
    }

    gachaDetail.listPurchase = getGachaPurchase

    return await gachaDetail
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listBoughtGacha = async (data: IListBoughtGacha) => {
  try {

    let page = 0

    let sort = data.sortAsc ? JSON.parse('{"' + data.sort + '":1}') : JSON.parse('{"' + data.sort + '":-1}')

    if (
      data &&
      data.page
    ) {
      page = data.page
    }
    const query = { profile: data.userId }
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const count: number = await GachaPurchaseModel.countDocuments(query)

    const result = await GachaPurchaseModel.aggregate(
      [
        {
          $match: {
            profile: ObjectId(data.userId),
          }
        },
        {
          "$lookup":
          {
            "from": "gachas",
            "localField": "gacha",
            "foreignField": "_id",
            "let": { "requestIdGacha": "$requestId" },
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "gachaitemsets",
                  "localField": "items",
                  "foreignField": "_id",
                  "let": {
                    requestIdItem: '$$requestIdGacha'
                  },
                  "pipeline": [
                    {
                      $match: {
                        "$expr": {
                          $and: [
                            { $eq: ["$requestId", "$$requestIdItem"] },
                            { $eq: ["$claimBy", ObjectId(data.userId)] }
                          ]
                        }
                      },
                    },
                    {
                      "$lookup":
                      {
                        "from": "gachaitems",
                        "localField": "items",
                        "foreignField": "_id",
                        "as": "items",
                      },
                    }
                  ],
                  "as": "items",
                },
              },
              { "$unwind": { "path": "$items", "preserveNullAndEmptyArrays": true } },
              {
                $project: {
                  _id: 1,
                  contractGachaId: 1,
                  items: {
                    $ifNull: ["$items", null]
                  },
                  price: 1,
                  profile: 1,
                  gachaName: 1,
                  description: 1,
                  bannerImg: 1,
                  thumbnail: 1,
                }
              }
            ],
            "as": "gacha"
          }
        },
        {
          "$unwind": "$gacha"
        },
        {
          $project: {
            requestId: 1,
            price: 1,
            active: true,
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
            chain: {
              $ifNull: ["$chain", null]
            },
            currency: {
              $ifNull: ["$currency", null]
            },
            gacha: 1,
            claimStatus: 1,
            txHash: 1,
            isScBuy: 1
          }
        },
        {
          $sort: sort
        }, {
          $skip: skip
        }, {
          $limit: limit
        }
      ]
    )

    for (let i = 0; i < result.length; i++) {
      result[i].claimable = false
      if (result[i].claimStatus == false && result[i].isScBuy == IS_SC_STATUS[2]) {
        const requestResult: any = await getFromRequestIdList(result[i].gacha.contractGachaId, [result[i].requestId])
        if (requestResult && +requestResult[0].itemsId !== 0) {
          const foundItemSetData = await GachaItemSetModel.findOne({
            gacha: result[i].gacha._id,
            // index: +requestResult[0].itemsId,
            itemsId: +requestResult[0].itemsId,
            isScAdd: IS_SC_STATUS[2],
            isScRemove: { $ne: IS_SC_STATUS[2] },
          }).populate({
            path: 'items',
            match: {
              active: true
            },
            select: 'itemAddress itemTokenId itemAmount nftType image description external_url name attributes'
          }).lean()
          if (foundItemSetData) {
            result[i].gacha.items = foundItemSetData
            result[i].claimable = true
          }
        }
      }
    }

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

const updateGacha = async (data: IUpdateGacha) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }

    const gachaData = await GachaModel.findOne({
      _id: data.gachaId,
      profile: profileData._id,
      isDelete: false
    }).select({
      contractGachaId: 1,
      active: 1,
      items: 1,
      isScCreate: 1
    })

    if (!gachaData) {
      throw `Gacha is not found`
    }

    if (gachaData.active && (data.status == "Draft" || !data.active)) {
      throw `Can't change active status`
    }

    // Verify currency is supported and price greater than minPrice.
    const validPrice = await verifyCurrencyAndPrice(data.currency, data.price)
    if (!validPrice.status) {
      throw validPrice.message
    }

    const dateTime = new Date().getTime()

    let itemSetIdToUpdate = []
    for (let index = 0; index < gachaData.items.length; index++) {
      const itemSet = await GachaItemSetModel.findOne({ _id: gachaData.items[index] }).select({ _id: 1, txHashAdd: 1, isScAdd: 1 }).lean()
      if (itemSet && (itemSet.txHashAdd == null || itemSet.isScAdd == IS_SC_STATUS[1])) {
        itemSetIdToUpdate.push(itemSet._id)
      }
    }
    await GachaItemSetModel.updateMany({
      _id: { $in: itemSetIdToUpdate },
    }, {
      txHashAdd: data.txHash,
      isScAdd: data.txHash ? IS_SC_STATUS[0] : IS_SC_STATUS[3],
      updatedAt: dateTime,
      createdAt: dateTime,
    })

    let isScCreate = gachaData.isScCreate
    if (isScCreate !== IS_SC_STATUS[2]) {
      if (data.txHash) {
        isScCreate = IS_SC_STATUS[0]
      } else {
        isScCreate = IS_SC_STATUS[3]
      }
    }

    const updateGacha: any = await GachaModel.findOneAndUpdate({
      _id: data.gachaId
    }, {
      gachaName: data.gachaName,
      description: data.description,
      bannerImg: data.bannerImg,
      thumbnail: data.thumbnail,
      status: data.status,
      active: data.active,
      price: data.price,
      currency: data.currency,
      txHash: data.txHash,
      isScCreate: isScCreate,
      isPriceLower: false,
      isUnsupportedToken: false,
      updatedAt: dateTime
    },
      {
        returnOriginal: false
      }).populate({
        path: 'currency',
        select: '_id currencyName'
      }).lean()

    updateGacha.currency = {
      id: updateGacha.currency._id,
      name: updateGacha.currency.currencyName
    }

    return {
      data: updateGacha
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listOwnerGacha = async (data: IListOwnerGacha) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileData) {
      throw `Profile is not found`
    }

    let query: any = {}
    let page = 0

    let sort = data.sortAsc ? JSON.parse('{"' + data.sort + '":1}') : JSON.parse('{"' + data.sort + '":-1}')

    query.profile = profileData._id
    query.isDelete = false

    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const gahchaList = await GachaModel.aggregate([{
      $match: query
    }, {
      "$lookup":
      {
        "from": "stablecoins",
        "localField": "currency",
        "foreignField": "_id",
        "pipeline": [
          {
            $lookup: {
              "from": "chains",
              "localField": "chain",
              "foreignField": "_id",
              "as": "chain"
            },
          },
          { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
        ],
        "as": "currency",
      },
    },
    { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
    {
      $project: {
        _id: 1,
        contractGachaId: 1,
        itemsCount: {
          $size: "$items"
        },
        active: 1,
        status: 1,
        price: 1,
        isDelete: 1,
        txHash: 1,
        isScCreate: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
        profile: 1,
        gachaName: 1,
        description: 1,
        bannerImg: 1,
        thumbnail: 1,
        isPriceLower: { $ifNull: ["$isPriceLower", true] },
        isUnsupportedToken: { $ifNull: ["$isUnsupportedToken", true] },
        chain: {
          name: { $ifNull: ["$currency.chain.name", null] },
          image: { $ifNull: ["$currency.chain.image", null] }
        },
        currency: {
          name: { $ifNull: ["$currency.currencyName", null] },
          symbol: { $ifNull: ["$currency.symbol", null] },
          id: { $ifNull: ["$currency._id", null] }
        },
      }
    }, {
      $sort: sort
    }, {
      $facet: {
        count: [{
          $count: "total"
        }],
        result: [
          {
            $skip: skip
          },
          {
            $limit: limit
          }
        ]
      }
    },
    { "$unwind": { "path": "$count", "preserveNullAndEmptyArrays": true } },
    {
      $project: {
        total: { $ifNull: ["$count.total", 0] },
        result: "$result"
      }
    }])

    const result = gahchaList[0].result
    const count = gahchaList[0].total
    for (let i = 0; i < result.length; i++) {
      const gachaInfo: any = await getGachaponInfo(result[i].contractGachaId)
      result[i].soldCount = gachaInfo ? +gachaInfo.soldCount : 0
      result[i].display = DISPLAY_STATUS[1]

      //Find error itemset
      const totalError = await GachaItemSetModel.find({
        gacha: result[i]._id,
        $or: [{
          isScAdd: { $eq: IS_SC_STATUS[1] }
        }, {
          isScRemove: { $eq: IS_SC_STATUS[1] }
        }]
      })
      //All
      if (totalError.length == result[i].itemCount) {
        result[i].display = DISPLAY_STATUS[2]
        continue
      }
      //Some
      if (totalError.length > 0) {
        result[i].display = DISPLAY_STATUS[0]
        continue
      }

      //Find pending itemset
      const totalPending = await GachaItemSetModel.find({
        gacha: result[i]._id,
        $or: [{
          isScAdd: { $eq: IS_SC_STATUS[0] }
        }, {
          isScRemove: { $eq: IS_SC_STATUS[0] }
        }]
      })
      // Some pending
      if (totalPending.length > 0) {
        result[i].display = DISPLAY_STATUS[3]
        continue
      }
    }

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
const editTitleItemSet = async (data: IEditTitleItemSet) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }

    const itemSetData = await GachaItemSetModel.findOne({
      _id: data.itemSetId,
      profile: profileData._id,
      claimStatus: false,
      active: true
    }).select({
      title: 1
    })

    if (!itemSetData) {
      throw `ItemSet's data is not found`
    }

    const dateTime = new Date().getTime()

    const updateItemSetData = await GachaItemSetModel.findOneAndUpdate({
      _id: itemSetData._id
    }, {
      title: data.title,
      updated: dateTime
    }, {
      new: true
    })

    return {
      data: updateItemSetData
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const activeGacha = async (data: IActiveGacha) => {
  try {
    //Verify gacha is already exists.
    const foundGacha = await GachaModel.findOne({
      _id: data.gachaId,
      profile: data.userId
    }).select({
      price: 1,
      currency: 1
    }).lean()

    if (!foundGacha) {
      throw `Is not own a gacha.`
    }

    if (data.active) {
      if (!foundGacha.currency) {
        throw `Please update gacha's currency.`
      }
      // Verify currency is supported and price greater than minPrice.
      const validPrice = await verifyCurrencyAndPrice(foundGacha.currency, foundGacha.price)
      if (!validPrice.status) {
        throw validPrice.message
      }
    }
    //Update gacha
    let result = await GachaModel.findOneAndUpdate(
      { _id: data.gachaId },
      { active: data.active },
      { new: true }
    ).populate({
      path: 'currency',
      select: '_id currencyName'
    }).select({
      contractGachaId: 1,
      items: 1,
      active: 1,
      status: 1,
      price: 1,
      currency: 1,
      txHash: 1,
      isScCreate: 1,
      soldCount: 1,
      createdAt: 1,
      updatedAt: 1,
      _id: 1,
      profile: 1,
      gachaName: 1,
      description: 1,
      bannerImg: 1,
      thumbnail: 1
    }).lean()

    result.currency = {
      name: result.currency?.currencyName || null,
      id: result.currency?._id || null
    }

    return { data: result }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const gachaOwnerDetail = async (data: IOwnerDetailGacha) => {
  try {
    // Find user
    const profileDetail = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileDetail) {
      throw `User with public address is not found`
    }
    //Get gacha detail
    let gachaDetail = await GachaModel
      .findOne({
        _id: data.gachaId,
        profile: profileDetail._id,
        isDelete: false
      })
      .populate({
        path: 'items',
        match: {
          active: true
        },
        select: 'items claimBy claimStatus index title  txHashAdd txHashRemove isScAdd isScRemove',
        populate: [{
          path: 'items',
          match: {
            active: true
          },
          select: 'itemAddress itemTokenId itemAmount nftType index image description external_url name attributes'
        }, {
          path: 'claimBy',
          select: 'name'
        },
        ]
      })
      .populate({
        path: 'currency',
        select: 'currencyName image symbol addressCoin',
        populate: [{
          path: 'chain',
          select: 'name symbol image '
        }]
      })
      .select({
        _id: 1,
        contractGachaId: 1,
        items: 1,
        active: 1,
        status: 1,
        price: 1,
        isDelete: 1,
        txHash: 1,
        isScCreate: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
        profile: 1,
        isPriceLower: { $ifNull: ["$isPriceLower", true] },
        isUnsupportedToken: { $ifNull: ["$isUnsupportedToken", true] },
        currency: 1,
        gachaName: 1,
        description: 1,
        bannerImg: 1,
        thumbnail: 1,
      })
      .lean()

    if (!gachaDetail) {
      throw `Can't find gacha.`
    }

    gachaDetail.chain = gachaDetail?.currency?.chain ? {
      name: gachaDetail.currency.chain.name,
      image: gachaDetail.currency.chain.image,
      id: gachaDetail.currency.chain._id
    } : null
    gachaDetail.currency = gachaDetail?.currency ? {
      name: gachaDetail.currency.currencyName,
      id: gachaDetail.currency._id,
      symbol: gachaDetail.currency.symbol,
      addressCurrency: gachaDetail.currency.addressCoin
    } : null

    //Check itemSet is isFulfilled
    const itemSetIdList = gachaDetail.items.map((itemSet) => itemSet.index)
    const getItemFulfill = await getGachaponItemsList(gachaDetail.contractGachaId, itemSetIdList)

    for (let i = 0; i < gachaDetail.items.length; i++) {
      let fulfill = false
      if (gachaDetail.contractGachaId !== null) {
        if (!gachaDetail.items[i].claimStatus) {
          if (getItemFulfill[i].isFulfilled) {
            fulfill = true
          }
        } else {
          fulfill = true
        }
      }
      gachaDetail.items[i].fulfill = fulfill
    }
    return await gachaDetail
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const gachaPurchaseDetail = async (data: IGachaPurchaseDetail) => {
  try {
    // Find user
    const profileDetail = await ProfileModel.findOne({ address: data.address }).lean()
    if (!profileDetail) {
      throw `User with public address is not found`
    }
    //Get gacha purchase
    const gachaPurchaseDetail = await GachaPurchaseModel
      .findOne({
        _id: data.purchaseId,
        profile: profileDetail._id
      })
      .populate({
        path: 'items',
        match: {
          active: true
        },
        select: 'items claimBy claimStatus index title  txHashAdd txHashRemove isScAdd isScRemove',
        populate: [{
          path: 'items',
          match: {
            active: true
          },
          select: 'itemAddress itemTokenId itemAmount nftType index image description external_url name attributes'
        }, {
          path: 'claimBy',
          select: 'name'
        },
        ]
      })
      .populate({
        path: 'gacha',
        select: 'contractGachaId currency',
        populate: [{
          path: 'currency',
          select: "currencyName _id symbol"
        }]
      })
      .select({
        status: 1,
        requestId: 1,
        price: 1,
        claimStatus: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
        gacha: 1,
        items: 1,
        txHash: 1,
        isScBuy: 1,
        chain: {
          $ifNull: ["$chain", null]
        },
      })
      .lean()

    if (!gachaPurchaseDetail) {
      throw `Can't find gacha.`
    } else {
      gachaPurchaseDetail.currency = gachaPurchaseDetail.gacha.currency || {
        _id: null,
        symbol: null,
        currencyName: null
      };
      delete gachaPurchaseDetail.gacha.currency;
    }

    //Check itemSet is isFulfilled
    if (gachaPurchaseDetail.claimStatus || gachaPurchaseDetail.isScBuy != IS_SC_STATUS[2]) {
      gachaPurchaseDetail.claimable = false
    } else {
      gachaPurchaseDetail.claimable = false
      const getItemFromRequestId = await getFromRequestIdList(gachaPurchaseDetail.gacha.contractGachaId, [gachaPurchaseDetail.requestId])
      if (getItemFromRequestId && +getItemFromRequestId[0].itemsId !== 0) {
        const foundItemSetData = await GachaItemSetModel.findOne({
          gacha: gachaPurchaseDetail.gacha._id,
          // index: +getItemFromRequestId[0].itemsId
          itemsId: +getItemFromRequestId[0].itemsId,
          isScAdd: IS_SC_STATUS[2],
          isScRemove: { $ne: IS_SC_STATUS[2] },
        }).populate({
          path: 'items',
          match: {
            active: true
          },
          select: 'itemAddress itemTokenId itemAmount nftType index image description external_url name attributes'
        }).lean()
        if (foundItemSetData) {
          gachaPurchaseDetail.items = foundItemSetData
          gachaPurchaseDetail.claimable = true
        }
      }
    }
    return gachaPurchaseDetail
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const randomGacha = async () => {
  try {

    const gacha = await GachaModel.aggregate([
      {
        $match: {
          active: true,
          isDelete: false,
          items: { $exists: true, $not: { $size: 0 } },
          isScCreate: IS_SC_STATUS[2],
          isPriceLower: false,
          isUnsupportedToken: false
        }
      },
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
      }, {
        $project: {
          _id: "$_id"
        }
      },
      {
        $sample: { size: 1 }
      }
    ])

    return {
      data: gacha.length > 0 ? gacha[0] : null
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteGacha = async (data: IDeleteGacha) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `Profile is not found`
    }

    const gachaData = await GachaModel.findOne({
      _id: data.gachaId,
      profile: profileData._id
    }).select({
      contractGachaId: 1,
      active: 1
    })

    if (!gachaData) {
      throw `Gacha is not found`
    }

    const dateTime = new Date().getTime()

    const updateGacha: any = await GachaModel.findOneAndUpdate({
      _id: data.gachaId
    }, {
      isDelete: true,
      updatedAt: dateTime
    },
      {
        new: true
      })

    return {
      data: {
        _id: updateGacha._id,
        isDelete: updateGacha.isDelete
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listItemSetByGachaId = async (data: IListItemSetByGachaId) => {
  try {
    //Get gacha detail
    const gachaDetail = await GachaModel
      .findOne({
        _id: data.gachaId,
        active: true,
        isDelete: false,
        isScCreate: IS_SC_STATUS[2],
        items: { $exists: true, $not: { $size: 0 } },
        isPriceLower: false,
        isUnsupportedToken: false
      })
      .populate({
        path: 'items',
        match: {
          active: true,
          isScAdd: IS_SC_STATUS[2],
          isScRemove: {
            $ne: IS_SC_STATUS[2]
          }
        },
        select: '_id title ',
      })
      .select({
        _id: 1,
        items: 1,
      })
      .lean()

    if (!gachaDetail) {
      throw 'gacha is not found'
    }

    return {
      data: gachaDetail.items
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listItemSet = async (data: IListItemSet) => {
  try {
    if (!await checkFilterBy(data.filterBy)) {
      throw `filterBy is wrong`
    }

    const gachaDetail = await GachaModel.findOne({
      _id: data.gachaId,
      active: true,
      isDelete: false,
      isScCreate: IS_SC_STATUS[2],
      items: { $exists: true, $not: { $size: 0 } }
    }).select({ _id: 1, contractGachaId: 1, items: 1 }).lean()

    if (!gachaDetail) {
      throw 'gacha is not found'
    }

    let query: any = {}
    query.active = true
    query.gacha = ObjectId(data.gachaId)
    query.isScAdd = IS_SC_STATUS[2]
    query.isScRemove = {
      $ne: IS_SC_STATUS[2]
    }

    const page = data.page ? data.page : 0;
    const sort = data.sortAsc ? JSON.parse('{"' + data.sort + '":1}') : JSON.parse('{"' + data.sort + '":-1}')
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    if (data.itemSetId) {
      query._id = ObjectId(data.itemSetId)
    }

    if (data.filterBy) {
      if (data.filterBy == ITEMSET_FILTER_BY[0]) {
        query.claimStatus = false
      } else {
        query.claimStatus = true
      }
    }

    const count: number = await GachaItemSetModel.countDocuments(query)
    const result = await GachaItemSetModel
      .find(query)
      .populate({
        path: 'items',
        match: {
          active: true
        },
        select: '_id itemTokenId itemAmount image index description external_url name attributes itemAddress nftType'
      })
      .select({
        _id: 1,
        title: 1,
        index: 1,
        claimStatus: 1,
        claimBy: 1,
        txHashAdd: 1,
        txHashRemove: 1,
        isScAdd: 1,
        isScRemove: 1,
      })
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()

    //Check itemSet is isFulfilled
    const itemSetIdList = gachaDetail.items.map((itemSet) => itemSet.index)
    const getItemFulfill = await getGachaponItemsList(gachaDetail.contractGachaId, itemSetIdList)

    for (let i = 0; i < result.length; i++) {
      let fulfill = false
      if (gachaDetail.contractGachaId !== null) {
        if (!result[i].claimStatus) {
          if (getItemFulfill && getItemFulfill[i].isFulfilled) {
            fulfill = true
          }
        } else {
          fulfill = true
        }
      }
      result[i].fulfill = fulfill
    }

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createGacha,
  addGachaItemSet,
  removeGachaItemSet,
  listGacha,
  createGachaPurchase,
  claimGachaItemSet,
  gachaDetail,
  listBoughtGacha,
  updateGacha,
  listOwnerGacha,
  activeGacha,
  editTitleItemSet,
  gachaOwnerDetail,
  gachaPurchaseDetail,
  randomGacha,
  deleteGacha,
  listItemSetByGachaId,
  listItemSet
}
