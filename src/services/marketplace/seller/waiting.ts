
import MarketplaceItemModel from "../../../models/marketplaceItem"
import MarketplaceBundleModel from "../../../models/marketplaceBundle"
import MarketplaceSellModel from "../../../models/marketplaceSell"
import ChainModel from "../../../models/chain"
import TagModel from "../../../models/tag"
import StableCoinModel from "../../../models/stableCoin"
import MarketplaceHistoryModel from "../../../models/marketplaceHistory"
import MarketplaceCollectionModel from "../../../models/marketplaceCollection"
import {
  ICreateMarketPlaceItem,
  ICreateMarketPlaceBundle,
  IUpdateMarketPlaceItem,
  IUpdateMarketPlaceBundle,
  IListMarketPlaceItem,
  IQueryItem,
  IDeleteMarketMarketBundle,
  IDeleteMarketMarketItem,
  IListMarketPlaceBundle,
  IQueryBundle,
  IListMarketPlaceSellActive,
  IQuerySellActive,
  IListMarketPlaceSellInActive,
  IDetailSell,
  IListMarketPlaceItemForBundle,
} from "../../../types/seller"
import {
  checkTokenStandard,
  checkSortCreateAt
} from "../../../utils/marketplace/marketplaceItem"
import {
  checkSorting
} from "../../../utils/marketplace/marketplaceSell"
import { prepareQuery } from "../../../helpers/query"
import { getPriceRedis } from "../../../helpers/waiting"
import {
  CREATED_AT,
  TYPE,
  SORT,
  EVENT_NAME,
  IS_SC_STATUS
} from "../../../consts/marketplace"
import {
  sortWaitingMarketplace,
  sortMarketplace,
  getEventId
} from "../../../helpers/marketplace"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createMarketPlaceItem = async (data: ICreateMarketPlaceItem) => {
  try {
    const dateTime = new Date().getTime()
    const chainData = await ChainModel.findOne({ _id: data.chain })
    if (!chainData) {
      throw `The chain not found!.`
    }
    if (!await checkTokenStandard(data.tokenStandard)) {
      throw `The tokenStandard is invalid.`
    }
    let newTag = []
    if (data.newTag) {
      // Create new tag
      for (let i = 0; i < data.newTag.length; i++) {
        const duplicateTag = await TagModel.findOne({
          name: { $regex: new RegExp(`^${data.newTag[i]}$`), $options: 'i' }
        }).lean()
        // check name duplicate
        if (duplicateTag) {
          //use _id from tag found
          newTag.push(duplicateTag._id)
        } else {
          //create new tag
          const saveTag = new TagModel({
            name: data.newTag[i],
            active: true,
            profile: data.userId,
            createdAt: dateTime,
            updatedAt: dateTime,
          })
          await saveTag.save()
          newTag.push(saveTag._id)
        }
      }
    }
    // Create a new MarketplaceItem and save it to DB.
    const newItem: any = new MarketplaceItemModel({
      chain: data.chain,
      contractAddress: data.contractAddress,
      tokenStandard: data.tokenStandard,
      tokenId: data.tokenId,
      name: data.name,
      description: data.description,
      urlImage: data.urlImage,
      tag: [...data.tag, ...newTag],
      sellerId: data.userId,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newItem.save()

    const eventId = await getEventId(EVENT_NAME[0])

    const historyData = new MarketplaceHistoryModel({
      item: newItem._doc._id,
      event: eventId,
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: dateTime,
    })
    await historyData.save()

    return {
      data: {
        ...newItem._doc,
        message: `The created item to the marketplace successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createMarketPlaceBundle = async (data: ICreateMarketPlaceBundle) => {
  try {
    const dateTime = new Date().getTime()
    // Create a new MarketplaceBundle and save it to DB.
    const newBundle: any = new MarketplaceBundleModel({
      image: data.image,
      name: data.name,
      description: data.description,
      createdAt: dateTime,
      createdBy: data.userId,
      updatedAt: dateTime
    })
    await newBundle.save()

    // Update MarketplaceItem to save bundleId
    await MarketplaceItemModel.updateMany({
      _id: { $in: data.id }
    }, {
      bundle: newBundle._id,
    })

    const eventId = await getEventId(EVENT_NAME[3])

    // Create a new MarketplaceHistory and save it to DB.
    const historyData = new MarketplaceHistoryModel({
      bundle: newBundle._id,
      event: eventId,
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: dateTime,
    })
    await historyData.save()

    return {
      data: {
        ...newBundle._doc,
        message: `The bundle waiting for sell was created to the marketplace successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateMarketPlaceItem = async (data: IUpdateMarketPlaceItem) => {
  try {
    const dateTime = new Date().getTime()
    // Combine tag and newTag
    const checkTags = [...data.tag, ...data.newTag];
    if (checkTags.length < 1 || checkTags.length > 5) {
      throw `Tag must be between 1 and 5`;
    }
    let query = {}
    if (data.item) {
      // Check the condition of item data
      const foundItem = await MarketplaceItemModel.findOne({ _id: data.item }).select({ _id: 1, sellerId: 1 }).lean()
      if (!foundItem) {
        throw `Item id  is not found!. Please try again.`
      }
      if (foundItem.sellerId.toString() != data.userId.toString()) {
        throw `Unable to update because permissions are invalid!. Please try again.`
      }
      // Set itemId to query
      query = {
        _id: data.item
      }
    } else {
      // Check the condition of bundle data
      const foundBundle = await MarketplaceBundleModel.findOne({ _id: data.bundle }).select({ _id: 1, createdBy: 1 }).lean()
      if (!foundBundle) {
        throw `Bundle id  is not found!. Please try again.`
      }
      if (foundBundle.createdBy.toString() != data.userId.toString()) {
        throw `Unable to update because permissions are invalid!. Please try again.`
      }
      // Set bundleId to query
      query = {
        bundle: data.bundle
      }
    }

    let newTag = []
    if (data.newTag) {
      // Create new tag
      for (let i = 0; i < data.newTag.length; i++) {
        const duplicateTag = await TagModel.findOne({
          name: { $regex: new RegExp(`^${data.newTag[i]}$`), $options: 'i' }
        }).lean()
        // check name duplicate
        if (duplicateTag) {
          //use _id from tag found
          newTag.push(duplicateTag._id)
        } else {
          //create new tag
          const saveTag = new TagModel({
            name: data.newTag[i],
            active: true,
            profile: data.userId,
            createdAt: dateTime,
            updatedAt: dateTime,
          })
          await saveTag.save()
          newTag.push(saveTag._id)
        }
      }
    }
    // Combine all tags and update data in DB
    const allTagUpdate = [...data.tag, ...newTag]
    await MarketplaceItemModel.updateMany({
      ...query,
    }, {
      tag: allTagUpdate,
      updatedAt: new Date()
    }, { new: true })

    const eventId = await getEventId(EVENT_NAME[1])
    // Create a new MarketplaceHistory and save it to DB.
    const historyData = new MarketplaceHistoryModel({
      item: data.item,
      event: eventId,
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: dateTime,
    })
    await historyData.save()

    return {
      data: {
        message: `The item waiting for sell was updated to the marketplace successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateMarketPlaceBundle = async (data: IUpdateMarketPlaceBundle) => {
  try {
    // Find item data by _id and sellerId
    const itemData = await MarketplaceItemModel.find({ _id: { $in: data.item } }).select({ _id: 1, sellerId: 1 }).lean()
    // Check conditions of items
    for (let i = 0; i < itemData.length; i++) {
      if (itemData.length < data.item.length) {
        throw `item is not found!.`
      }
      if (itemData[i].sellerId.toString() != data.userId.toString()) {
        throw `You are not an owner.`
      }
    }
    if ((itemData.length == 0) && (data.item.length > 0)) {
      throw `item is not found!.`
    }
    // Update the MarketplaceBundle data in DB
    const updateBundle = await MarketplaceBundleModel.findOneAndUpdate({
      _id: ObjectId(data.id.toString()),
    }, {
      name: data.name,
      description: data.description,
      image: data.image,
      updatedAt: new Date()
    }, { new: true })
    // Update bundleId in MarketplaceItem
    await MarketplaceItemModel.updateMany({
      bundle: { $in: data.id }
    }, {
      bundle: null,
    })
    await MarketplaceItemModel.updateMany({
      _id: { $in: data.item }
    }, {
      bundle: updateBundle._id,
    })

    const eventId = await getEventId(EVENT_NAME[4])
    // Create a new MarketplaceHistory and save it to DB.
    const historyData = new MarketplaceHistoryModel({
      bundle: data.id,
      event: eventId,
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: new Date(),
    })
    await historyData.save()

    return {
      data: {
        ...updateBundle._doc,
        message: `The bundle waiting for sell was updated to the marketplace successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMarketPlaceItem = async (data: IListMarketPlaceItem) => {
  try {
    let query: IQueryItem = {}
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? await sortWaitingMarketplace(data.sort) : { createdAt: -1 }
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Check if sorting is valid.
    if (!await checkSortCreateAt(data.sort)) {
      throw `sort is invalid.`
    }
    // Filter item name
    if (
      data &&
      data.search
    ) {
      query["item.name"] = { '$regex': await prepareQuery(data.search), '$options': 'i' }
    }
    // Filter chain
    if (data.chain) {
      query["item.chain._id"] = ObjectId(data.chain)
    }
    // Filter active
    if (data.isActive == true) {
      query["item.active"] = true
      query["item.bundle"] = null
    } else if (data.isActive == false) {
      query["item.active"] = false
    }
    // Count marketplace items.
    const count = await MarketplaceItemModel.aggregate(
      [
        {
          $match: { sellerId: data.userId }
        },
        {
          "$lookup":
          {
            "from": "marketplacesells",
            "localField": "_id",
            "foreignField": "item",
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "currencyDefault",
                  "foreignField": "_id",
                  "as": "currencyDefault"
                }
              },
              { "$unwind": { "path": "$currencyDefault", "preserveNullAndEmptyArrays": true } },
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "currencyStablecoin",
                  "foreignField": "_id",
                  "as": "currencyStablecoin"
                }
              },
              { "$unwind": { "path": "$currencyStablecoin", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacesell"
          }
        },
        { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "sellerId",
            "foreignField": "_id",
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "chains",
            "localField": "chain",
            "foreignField": "_id",
            "as": "chain"
          }
        },
        { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "tags",
            "localField": "tag",
            "foreignField": "_id",
            "as": "tag"
          }
        },
        {
          $project:
          {
            _id: 0,
            sell: {
              id: {
                $ifNull: ["$marketplacesell._id", null]
              },
              currencyDefault: {
                $ifNull: ["$marketplacesell.currencyDefault.symbol", null]
              },
              currencyStablecoin: {
                $ifNull: ["$marketplacesell.currencyStablecoin.symbol", null]
              },
              defaultIcon: {
                $ifNull: ["$marketplacesell.currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$marketplacesell.currencyStablecoin.image", null]
              },
              priceCurrency: {
                $ifNull: ["$marketplacesell.priceCurrency", null]
              },
              priceStablecoin: null
            },
            item: {
              id: "$_id",
              name: "$name",
              image: "$urlImage",
              tokenId: "$tokenId",
              nameOwner: "$profile.name",
              chain: {
                _id: "$chain._id",
                image: "$chain.image",
                name: "$chain.name"
              },
              tag: "$tag.name",
              bundle: "$bundle",
              active: "$active"
            },
          }
        },
        {
          $match: query
        },
        {
          $count: "total"
        }
      ]
    )
    // Get the list of marketplace items.
    const result = await MarketplaceItemModel.aggregate(
      [
        {
          $match: { sellerId: data.userId }
        },
        {
          "$lookup":
          {
            "from": "marketplacesells",
            "localField": "_id",
            "foreignField": "item",
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "currencyDefault",
                  "foreignField": "_id",
                  "as": "currencyDefault"
                }
              },
              { "$unwind": { "path": "$currencyDefault", "preserveNullAndEmptyArrays": true } },
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "currencyStablecoin",
                  "foreignField": "_id",
                  "as": "currencyStablecoin"
                }
              },
              { "$unwind": { "path": "$currencyStablecoin", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacesell"
          }
        },
        { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "sellerId",
            "foreignField": "_id",
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "chains",
            "localField": "chain",
            "foreignField": "_id",
            "as": "chain"
          }
        },
        { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "tags",
            "localField": "tag",
            "foreignField": "_id",
            "as": "tag"
          }
        },
        {
          $project:
          {
            _id: 0,
            sell: {
              id: {
                $ifNull: ["$marketplacesell._id", null]
              },
              currencyDefault: {
                $ifNull: ["$marketplacesell.currencyDefault.symbol", null]
              },
              currencyStablecoin: {
                $ifNull: ["$marketplacesell.currencyStablecoin.symbol", null]
              },
              defaultIcon: {
                $ifNull: ["$marketplacesell.currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$marketplacesell.currencyStablecoin.image", null]
              },
              priceCurrency: {
                $ifNull: ["$marketplacesell.priceCurrency", null]
              },
              priceStablecoin: null
            },
            item: {
              id: "$_id",
              name: "$name",
              image: "$urlImage",
              tokenId: "$tokenId",
              nameOwner: "$profile.name",
              chain: {
                _id: "$chain._id",
                image: "$chain.image",
                name: "$chain.name"
              },
              tag: "$tag.name",
              bundle: "$bundle",
              active: "$active",
              createdAt: { $toLong: "$createdAt" },
            },
          }
        },
        {
          $match: query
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
      ]
    )

    // Calculate and set stablecoin prices.
    for (let i = 0; i < result.length; i++) {
      if (result[i].sell.currencyDefault != 'USDT' && result[i].sell.currencyDefault != null) {
        const getPrice = await getPriceRedis(result[i].sell.currencyDefault, 'USDT', 'kucoin')
        const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[i].sell.priceCurrency)).toFixed(2)
        getPrice ? result[i].sell.priceStablecoin = calPriceStablecoin.toString() : null
      }
    }

    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteMarketPlaceBundle = async (data: IDeleteMarketMarketBundle) => {
  try {
    // Find MarketplaceBundle and check if exists
    const dataBundle = await MarketplaceBundleModel.findOne({
      _id: data.id
    })
    if (!dataBundle) {
      throw `Bundle is not found!. Please try again.`
    }
    // Check owner of marketplace bundle
    if (dataBundle.createdBy.toString() != data.userId.toString()) {
      throw `Unable to delete because delete permissions are invalid!. Please try again.`
    }
    // Remove bundleId in every MarketplaceItem
    await MarketplaceItemModel.updateMany({
      bundle: { $in: data.id }
    }, {
      bundle: null,
    })
    // Delete the marketplace bundle from the DB.
    await MarketplaceBundleModel.deleteOne({ _id: data.id })

    const eventId = await getEventId(EVENT_NAME[5])
    // Create a new MarketplaceHistory and save it to DB.
    const historyData = new MarketplaceHistoryModel({
      bundle: dataBundle._id,
      event: eventId,
      ipAddress: data.ipAddress,
      profile: data.userId,
      createdAt: new Date(),
    })
    await historyData.save()

    return {
      data: {
        message: "The bundle waiting for sale was deleted from the marketplace successfully."
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteMarketPlaceItem = async (data: IDeleteMarketMarketItem) => {
  try {
    const eventId = await getEventId(EVENT_NAME[2])
    for (let index = 0; index < data.item.length; index++) {
      // Find MarketplaceItem and check if exists
      const dataItem = await MarketplaceItemModel.findOne({
        _id: data.item[index],
      })
      if (!dataItem) {
        throw `Item: ` + data.item[index] + ` is not found!. Please try again.`
      }
      // Check owner of marketplace item
      if (dataItem.sellerId.toString() != data.userId.toString()) {
        throw `Unable to delete item: ` + dataItem._id + ` because delete permissions are invalid!. Please try again.`
      }
      // Create a new MarketplaceHistory and save it to DB.
      const historyData = new MarketplaceHistoryModel({
        item: data.item[index],
        event: eventId,
        ipAddress: data.ipAddress,
        profile: data.userId,
        createdAt: new Date(),
      })
      await historyData.save()
    }
    // Delete the marketplace item from the DB.
    await MarketplaceItemModel.deleteMany({ _id: { $in: data.item } })

    return {
      data: {
        message: "The item was deleted successfully."
      },
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMarketPlaceBundle = async (data: IListMarketPlaceBundle) => {
  try {
    let query: IQueryBundle = {}
    query.createdBy = data.userId
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? await sortWaitingMarketplace(data.sort) : null
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Check if sorting is valid.
    if (!await checkSortCreateAt(data.sort)) {
      throw `sort is invalid.`
    }
    // Filter Bundle name
    if (
      data &&
      data.search
    ) {
      query.name = { '$regex': await prepareQuery(data.search), '$options': 'i' }
    }
    // Count marketplace items.
    const count: number = await MarketplaceBundleModel.countDocuments(query)
    // Get the list of marketplace bundles.
    const result = await MarketplaceBundleModel.aggregate(
      [
        {
          $match: query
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
          "$lookup":
          {
            "from": "marketplacesells",
            "localField": "_id",
            "foreignField": "bundle",
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "currencyDefault",
                  "foreignField": "_id",
                  "as": "currencyDefault"
                }
              },
              { "$unwind": { "path": "$currencyDefault", "preserveNullAndEmptyArrays": true } },
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "currencyStablecoin",
                  "foreignField": "_id",
                  "as": "currencyStablecoin"
                }
              },
              { "$unwind": { "path": "$currencyStablecoin", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacesell"
          }
        },
        { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "createdBy",
            "foreignField": "_id",
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
        {
          $project:
          {
            _id: 0,
            sell: {
              _id: {
                $ifNull: ["$marketplacesell._id", null]
              },
              currencyDefault: {
                $ifNull: ["$marketplacesell.currencyDefault.symbol", null]
              },
              currencyStablecoin: {
                $ifNull: ["$marketplacesell.currencyStablecoin.symbol", null]
              },
              defaultIcon: {
                $ifNull: ["$marketplacesell.currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$marketplacesell.currencyStablecoin.image", null]
              },
              priceCurrency: {
                $ifNull: ["$marketplacesell.priceCurrency", null]
              },
              priceStablecoin: null
            },
            bundle: {
              _id: "$_id",
              name: "$name",
              description: "$description",
              image: "$image",
              nameOwner: "$profile.name"
            },
          }
        },
      ]
    )
    // Calculate and set stablecoin prices.
    const currencyStablecoin = await StableCoinModel.findOne({ symbol: 'USDT' }).select({ symbol: 1, image: 1 }).lean()
    for (let i = 0; i < result.length; i++) {
      if (result[i].sell.currencyDefault != 'USDT' && result[i].sell.currencyDefault != null) {
        const getPrice = await getPriceRedis(result[i].sell.currencyDefault, 'USDT', 'kucoin')
        const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[i].sell.priceCurrency)).toFixed(2)
        getPrice ? result[i].sell.priceStablecoin = calPriceStablecoin.toString() : null
      }
      if (currencyStablecoin && result[i].sell.id) {
        result[i].sell.currencyStablecoin = currencyStablecoin.symbol
        result[i].sell.stablecoinIcon = currencyStablecoin.image
      }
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

const listMarketPlaceSellActive = async (data: IListMarketPlaceSellActive) => {
  try {
    let query: IQuerySellActive = {}
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? await sortMarketplace(data.sort, true) : ""
    const collation = (data.sort != SORT[0] && data.sort != SORT[1] && data.sort != SORT[2] && data.sort != SORT[6])
      ? JSON.parse('{"locale": "en_US", "numericOrdering": true}') : {}
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Check if sorting is valid.
    if (!await checkSorting(data.sort)) {
      throw `sort is invalid.`
    }
    // Check if type is valid.
    if (data.type && !TYPE.includes(data.type)) {
      throw `Invalid type`
    }
    // Filter type (item or bundle)
    let type = {}
    if (data.type) {
      if (data.type == TYPE[0]) {
        type = {
          "item": {
            "$ne": null
          }
        }
      }
      else if (data.type == TYPE[1]) {
        type = {
          "bundle": {
            "$ne": null
          }
        }
      }
    }
    // Filter active,isBuy and ending
    let isActive = true
    query["sell.isBuy"] = false
    if (data.sort && data.sort == SORT[1]) {
      isActive = false
      query["sell.isBuy"] = true
    }
    if (data.sort && data.sort == SORT[2]) {
      query["sell.ending"] = { '$gte': new Date().getTime() }
    }
    // Filter item or bundle name
    let search: any = { $match: {} }
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          $or: [{
            'item.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }, {
            'bundle.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }]
        }
      }
    }
    // Filter currencyDefault
    if (
      data &&
      data.currencyDefault
    ) {
      query["sell.currencyDefault"] = { '$regex': await prepareQuery(data.currencyDefault), '$options': 'i' }
    }
    const priceMin = data.priceMin ? data.priceMin : null
    const priceMax = data.priceMax ? data.priceMax : null
    // Filter priceMin and priceMax
    if (priceMin) {
      query["sell.priceCurrency"] = { '$gte': Number(priceMin) };
    }
    if (priceMax) {
      query["sell.priceCurrency"] = { ...query["sell.priceCurrency"], '$lte': Number(priceMax) };
    }
    // Filter tokenStandard
    query["$or"] = [
      { "item.tokenStandard": { $ne: "ERC-721" } },
      { $and: [{ "item.tokenStandard": "ERC-721" }, { "item.bundle": null }] }
    ]
    // Filter scSell is not "Error"
    query["sell.scSell"] = { $ne: IS_SC_STATUS[1] }
    // Count marketplace item or bundle in sell.
    const count = await MarketplaceSellModel.aggregate(
      [
        {
          $match: { sellerId: data.userId, isActive: isActive }
        },
        {
          "$lookup":
          {
            "from": "stablecoins",
            "localField": "currencyDefault",
            "foreignField": "_id",
            "as": "currencyDefault"
          }
        },
        { "$unwind": { "path": "$currencyDefault", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "stablecoins",
            "localField": "currencyStablecoin",
            "foreignField": "_id",
            "as": "currencyStablecoin"
          }
        },
        { "$unwind": { "path": "$currencyStablecoin", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplaceitems",
            "localField": "item",
            "foreignField": "_id",
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "profiles",
                  "localField": "sellerId",
                  "foreignField": "_id",
                  "as": "ownerItem"
                }
              },
              { "$unwind": { "path": "$ownerItem", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          }
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplacebundles",
            "localField": "bundle",
            "foreignField": "_id",
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "profiles",
                  "localField": "createdBy",
                  "foreignField": "_id",
                  "as": "ownerBundle"
                }
              },
              { "$unwind": { "path": "$ownerBundle", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          $match: type
        },
        {
          $project:
          {
            _id: 0,
            isBundle: { $cond: ["$bundle", true, false] },
            sell: {
              _id: {
                $ifNull: ["$_id", null]
              },
              scSell: {
                $ifNull: ["$scSell", null]
              },
              currencyDefault: {
                $ifNull: ["$currencyDefault.symbol", null]
              },
              currencyStablecoin: {
                $ifNull: ["$currencyStablecoin.symbol", null]
              },
              defaultIcon: {
                $ifNull: ["$currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$currencyStablecoin.image", null]
              },
              priceCurrency: {
                $ifNull: [{ $toDouble: "$priceCurrency" }, null]
              },
              isBuy: {
                $ifNull: ["$isBuy", null]
              },
              ending: {
                $ifNull: [{ $toLong: "$ending" }, null]
              },
              createdAt: {
                $ifNull: [{ $toLong: "$createdAt" }, null]
              },
              updatedAt: {
                $ifNull: [{ $toLong: "$updatedAt" }, null]
              },
              priceStablecoin: null,
              isUnsupportedToken: {
                $ifNull: ["$isUnsupportedToken", true]
              }
            },
            item: {
              id: {
                $ifNull: ["$marketplaceitem._id", null]
              },
              name: {
                $ifNull: ["$marketplaceitem.name", null]
              },
              image: {
                $ifNull: ["$marketplaceitem.urlImage", null]
              },
              tokenId: {
                $ifNull: ["$marketplaceitem.tokenId", null]
              },
              tokenStandard: {
                $ifNull: ["$marketplaceitem.tokenStandard", null]
              },
              bundle: {
                $ifNull: ["$marketplaceitem.bundle", null]
              },
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", null]
              }
            },
            bundle: {
              id: {
                $ifNull: ["$marketplacebundle._id", null]
              },
              name: {
                $ifNull: ["$marketplacebundle.name", null]
              },
              image: {
                $ifNull: ["$marketplacebundle.image", null]
              },
              description: {
                $ifNull: ["$marketplacebundle.description", null]
              },
              nameOwner: {
                $ifNull: ["$marketplacebundle.ownerBundle.name", null]
              }
            },
          }
        },
        {
          $match: query
        },
        {
          ...search
        },
        {
          $count: 'total'
        }
      ]
    ).collation(collation)
    // Get marketplace item or bundle list in sell.
    const result = await MarketplaceSellModel.aggregate(
      [
        {
          $match: { sellerId: data.userId, isActive: isActive }
        },
        {
          "$lookup":
          {
            "from": "stablecoins",
            "localField": "currencyDefault",
            "foreignField": "_id",
            "as": "currencyDefault"
          }
        },
        { "$unwind": { "path": "$currencyDefault", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "stablecoins",
            "localField": "currencyStablecoin",
            "foreignField": "_id",
            "as": "currencyStablecoin"
          }
        },
        { "$unwind": { "path": "$currencyStablecoin", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplaceitems",
            "localField": "item",
            "foreignField": "_id",
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "profiles",
                  "localField": "sellerId",
                  "foreignField": "_id",
                  "as": "ownerItem"
                }
              },
              { "$unwind": { "path": "$ownerItem", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          }
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplacebundles",
            "localField": "bundle",
            "foreignField": "_id",
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "profiles",
                  "localField": "createdBy",
                  "foreignField": "_id",
                  "as": "ownerBundle"
                }
              },
              { "$unwind": { "path": "$ownerBundle", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          $match: type
        },
        {
          $project:
          {
            _id: 0,
            isBundle: { $cond: ["$bundle", true, false] },
            sell: {
              _id: {
                $ifNull: ["$_id", null]
              },
              scSell: {
                $ifNull: ["$scSell", null]
              },
              currencyDefault: {
                $ifNull: ["$currencyDefault.symbol", null]
              },
              currencyStablecoin: {
                $ifNull: ["$currencyStablecoin.symbol", null]
              },
              defaultIcon: {
                $ifNull: ["$currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$currencyStablecoin.image", null]
              },
              priceCurrency: {
                $ifNull: [{ $toDouble: "$priceCurrency" }, null]
              },
              isBuy: {
                $ifNull: ["$isBuy", null]
              },
              ending: {
                $ifNull: [{ $toLong: "$ending" }, null]
              },
              createdAt: {
                $ifNull: [{ $toLong: "$createdAt" }, null]
              },
              updatedAt: {
                $ifNull: [{ $toLong: "$updatedAt" }, null]
              },
              priceStablecoin: null,
              isUnsupportedToken: {
                $ifNull: ["$isUnsupportedToken", true]
              }
            },
            item: {
              id: {
                $ifNull: ["$marketplaceitem._id", null]
              },
              name: {
                $ifNull: ["$marketplaceitem.name", null]
              },
              image: {
                $ifNull: ["$marketplaceitem.urlImage", null]
              },
              tokenId: {
                $ifNull: ["$marketplaceitem.tokenId", null]
              },
              tokenStandard: {
                $ifNull: ["$marketplaceitem.tokenStandard", null]
              },
              bundle: {
                $ifNull: ["$marketplaceitem.bundle", null]
              },
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", null]
              }
            },
            bundle: {
              id: {
                $ifNull: ["$marketplacebundle._id", null]
              },
              name: {
                $ifNull: ["$marketplacebundle.name", null]
              },
              image: {
                $ifNull: ["$marketplacebundle.image", null]
              },
              description: {
                $ifNull: ["$marketplacebundle.description", null]
              },
              nameOwner: {
                $ifNull: ["$marketplacebundle.ownerBundle.name", null]
              }
            },
          }
        },
        {
          $match: query
        },
        {
          ...search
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
      ]
    ).collation(collation)

    // Calculate and set stablecoin prices.
    for (let i = 0; i < result.length; i++) {
      if (result[i].sell.currencyDefault != 'USDT' && result[i].sell.currencyDefault != null) {
        const getPrice = await getPriceRedis(result[i].sell.currencyDefault, 'USDT', 'kucoin')
        const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[i].sell.priceCurrency)).toFixed(2)
        getPrice ? result[i].sell.priceStablecoin = calPriceStablecoin.toString() : null
      }
    }

    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMarketPlaceSellInActive = async (data: IListMarketPlaceSellInActive) => {
  try {
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort == CREATED_AT[0] ? { createdAt: -1 } : { createdAt: 1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Check if sorting is valid.
    if (!await checkSortCreateAt(data.sort)) {
      throw `sort is invalid.`
    }
    // Check if type is valid.
    if (data.type && !TYPE.includes(data.type)) {
      throw `Invalid type`
    }
    // Filter item or bundle name
    let search: any = { $match: {} }
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          $or: [{
            'item.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }, {
            'bundle.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
          }]
        }
      }
    }

    // Get all sell data and put it into array, scCancel is not "Success"
    let arrayItemId = []
    let arrayBundleId = []
    const allSell = await MarketplaceSellModel.find({ scCancel: { $ne: IS_SC_STATUS[2] } }).select({ _id: 1, item: 1, bundle: 1 }).lean()
    allSell.forEach((sell) => {
      arrayItemId.push(sell.item)
      arrayBundleId.push(sell.bundle)
    })

    // Count and combine all of items and budles 
    let count = 0
    const countItem = await MarketplaceItemModel.aggregate(
      [
        {
          $match: {
            sellerId: data.userId,
            _id: { $nin: arrayItemId },
            $or: [
              { tokenStandard: { $ne: "ERC-721" } },
              { $and: [{ tokenStandard: "ERC-721" }, { bundle: null }] }
            ],
            active: true,
            isBuy: false,
          }
        },
        {
          $project: {
            _id: 0,
            item: {
              _id: "$_id",
              name: "$name",
            },
            bundle: {
              _id: null,
              name: null,
            }
          }
        },
        {
          $match: search["$match"]
        },
        {
          $count: 'total'
        }
      ]
    )

    const countBundle = await MarketplaceBundleModel.aggregate(
      [
        {
          $match: { createdBy: data.userId, _id: { $nin: arrayBundleId }, active: true, isBuy: false, }
        },
        {
          $project: {
            _id: 0,
            item: {
              _id: null,
              name: null,
            },
            bundle: {
              _id: "$_id",
              name: "$name",
            }
          }
        },
        {
          $match: search["$match"]
        },
        {
          $count: 'total'
        }
      ]
    )

    count = (countItem.length ? countItem[0].total : 0) + (countBundle.length ? countBundle[0].total : 0)

    // Get maeketplace items that not exists in sell
    const resultItem = await MarketplaceItemModel.aggregate(
      [
        {
          $match: {
            sellerId: data.userId,
            _id: { $nin: arrayItemId },
            $or: [
              { tokenStandard: { $ne: "ERC-721" } },
              { $and: [{ tokenStandard: "ERC-721" }, { bundle: null }] }
            ],
            active: true,
            isBuy: false,
          }
        },
        {
          $lookup:
          {
            from: "profiles",
            localField: "sellerId",
            foreignField: "_id",
            as: "ownerItem"
          }
        },
        { "$unwind": { "path": "$ownerItem", "preserveNullAndEmptyArrays": true } },
        {
          $project: {
            _id: 0,
            item: {
              _id: "$_id",
              name: "$name",
              image: ["$urlImage"],
              tokenId: "$tokenId",
              nameOwner: "$ownerItem.name",
            },
            bundle: {
              _id: null,
              name: null,
              description: null,
              image: null,
              nameOwner: null
            },
            createdAt: { $toLong: "$createdAt" }
          }
        },
        {
          $addFields: {
            isBundle: false
          }
        },
        {
          $match: search["$match"]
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
      ]
    )
    // Get maeketplace bundles that not exists in sell
    const resultBundle = await MarketplaceBundleModel.aggregate(
      [
        {
          $match: { createdBy: data.userId, _id: { $nin: arrayBundleId }, active: true, isBuy: false, }
        },
        {
          "$lookup":
          {
            "from": "marketplaceitems",
            "localField": "_id",
            "foreignField": "bundle",
            "pipeline": [{
              $limit: 1
            },
            {
              "$lookup":
              {
                "from": "profiles",
                "localField": "sellerId",
                "foreignField": "_id",
                "as": "profile"
              },
            },
            { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "ownerItem"
          },
        },
        { "$unwind": { "path": "$ownerItem", "preserveNullAndEmptyArrays": true } },
        {
          $project: {
            _id: 0,
            item: {
              _id: null,
              name: null,
              image: null,
              tokenId: null,
              nameOwner: null,
            },
            bundle: {
              _id: "$_id",
              name: "$name",
              description: "$description",
              image: "$image",
              nameOwner: {
                $ifNull: ["$ownerItem.profile.name", null]
              }
            },
            createdAt: { $toLong: "$createdAt" }
          }
        },
        {
          $addFields: {
            isBundle: true
          }
        },
        {
          $match: search["$match"]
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
      ]
    )

    // Calculate count and sorting
    let result = []
    if (data.type == TYPE[0]) {
      result = [...resultItem]
      count = count - (countBundle.length ? countBundle[0].total : 0)
    } else if (data.type == TYPE[1]) {
      result = [...resultBundle]
      count = count - (countItem.length ? countItem[0].total : 0)
    } else {
      result = [...resultItem, ...resultBundle]
      if (data.sort == CREATED_AT[0]) {
        result.sort((a, b) => b.createdAt - a.createdAt);
      } else {
        result.sort((a, b) => a.createdAt - b.createdAt);
      }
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

const detailSellMarketPlace = async (data: IDetailSell) => {
  try {
    let result = null
    let isOwner = null
    const isBundle = data.isBundle == 'true' ? true : false
    if (!isBundle) {
      // Get detail of marketplace item
      result = await MarketplaceItemModel.aggregate(
        [{
          $match: {
            _id: ObjectId(data.id.toString())
          }
        },
        {
          "$lookup":
          {
            "from": "marketplacesells",
            "localField": "_id",
            "foreignField": "item",
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "currencyDefault",
                  "foreignField": "_id",
                  "as": "currencyDefault"
                },
              },
              { "$unwind": { "path": "$currencyDefault", "preserveNullAndEmptyArrays": true } },
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "currencyStablecoin",
                  "foreignField": "_id",
                  "as": "currencyStablecoin"
                }
              },
              { "$unwind": { "path": "$currencyStablecoin", "preserveNullAndEmptyArrays": true } },
              {
                "$lookup":
                {
                  "from": "servicecharges",
                  "localField": "serviceCharge",
                  "foreignField": "_id",
                  "as": "serviceCharge"
                }
              },
              { "$unwind": { "path": "$serviceCharge", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacesell"
          },
        },
        { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplacecollections",
            "localField": "contractAddress",
            "foreignField": "address",
            "let": { chain: "$chain" },
            "pipeline": [
              { "$match": { "$expr": { "$eq": ["$chain", "$$chain"] } } },
              {
                "$project": {
                  _id: 1,
                  name: 1,
                  slugName: 1
                }
              }
            ],
            "as": "collection"
          },
        },
        { "$unwind": { "path": "$collection", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "chains",
            "localField": "chain",
            "foreignField": "_id",
            "as": "chain"
          }
        },
        { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "sellerId",
            "foreignField": "_id",
            "as": "sellerId"
          }
        },
        { "$unwind": { "path": "$sellerId", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "tags",
            "localField": "tag",
            "foreignField": "_id",
            "as": "tag"
          }
        },
        {
          $project:
          {
            _id: 0,
            sell: {
              _id: {
                $ifNull: ["$marketplacesell._id", null]
              },
              currencyDefault: {
                _id: { $ifNull: ["$marketplacesell.currencyDefault._id", null] },
                currencyName: { $ifNull: ["$marketplacesell.currencyDefault.currencyName", null] },
                image: { $ifNull: ["$marketplacesell.currencyDefault.image", null] },
                symbol: { $ifNull: ["$marketplacesell.currencyDefault.symbol", null] },
                addressCoin: { $ifNull: ["$marketplacesell.currencyDefault.addressCoin", null] }
              },
              priceCurrency: {
                $ifNull: ["$marketplacesell.priceCurrency", null]
              },
              iconCurrency: {
                $ifNull: ["$marketplacesell.currencyDefault.image", null]
              },
              iconStablecoin: {
                $ifNull: ["$marketplacesell.currencyStablecoin.image", null]
              },
              serviceCharge: {
                $ifNull: ["$marketplacesell.serviceCharge.serviceCharge", null]
              },
              creatorFee: {
                $ifNull: ["$marketplacesell.serviceCharge.creatorFee", null]
              },
              ending: {
                $ifNull: [{ $toLong: "$marketplacesell.ending" }, null]
              }
            },
            bundle: {
              _id: null,
              name: null,
              description: null,
              image: null,
              createdAt: null,
            },
            item: [{
              _id: "$_id",
              name: "$name",
              description: "$description",
              image: ["$urlImage"],
              contractAddress: "$contractAddress",
              chain: {
                _id: "$chain._id",
                name: "$chain.name",
                image: "$chain.image"
              },
              tag: {
                '$map': {
                  'input': '$tag',
                  'as': 'tag',
                  'in': {
                    _id: '$$tag._id',
                    name: '$$tag.name',
                  },
                }
              },
              collection: {
                id: {
                  $ifNull: ["$collection._id", null]
                },
                name: {
                  $ifNull: ["$collection.name", null]
                },
                slugName: {
                  $ifNull: ["$collection.slugName", null]
                },
              },
              tokenStandard: "$tokenStandard",
              tokenId: "$tokenId",
              amount: "$amount",
              sellerId: "$sellerId._id",
              nameOwner: "$sellerId.name",
              imageOwner: "$sellerId.image",
              createdAt: { $toLong: "$createdAt" },
              createdId: "$sellerId._id"
            }]
          }
        }]
      )
      // Set isOwner to return
      if (result[0]) {
        isOwner = result[0].item[0].sellerId.equals(data.userId);
      }
    } else {
      // Get detail of marketplace bundle
      result = await MarketplaceBundleModel.aggregate(
        [{
          $match: {
            _id: ObjectId(data.id.toString()),
          }
        },
        {
          "$lookup":
          {
            "from": "marketplaceitems",
            "localField": "_id",
            "foreignField": "bundle",
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "marketplacecollections",
                  "localField": "contractAddress",
                  "foreignField": "address",
                  "let": { chain: "$chain" },
                  "pipeline": [
                    { "$match": { "$expr": { "$eq": ["$chain", "$$chain"] } } },
                    {
                      "$project": {
                        _id: 1,
                        name: 1,
                        slugName: 1
                      }
                    }
                  ],
                  "as": "collection"
                },
              },
              { "$unwind": { "path": "$collection", "preserveNullAndEmptyArrays": true } },
              {
                "$lookup":
                {
                  "from": "chains",
                  "localField": "chain",
                  "foreignField": "_id",
                  "as": "chain"
                },
              },
              { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
              {
                "$lookup":
                {
                  "from": "tags",
                  "localField": "tag",
                  "foreignField": "_id",
                  "as": "tag"
                },
              },
            ],
            "as": "marketplaceitem"
          },
        },
        {
          "$lookup":
          {
            "from": "marketplacesells",
            "localField": "_id",
            "foreignField": "bundle",
            "pipeline": [
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "currencyDefault",
                  "foreignField": "_id",
                  "as": "currencyDefault"
                },
              },
              { "$unwind": { "path": "$currencyDefault", "preserveNullAndEmptyArrays": true } },
              {
                "$lookup":
                {
                  "from": "stablecoins",
                  "localField": "currencyStablecoin",
                  "foreignField": "_id",
                  "as": "currencyStablecoin"
                },
              },
              { "$unwind": { "path": "$currencyStablecoin", "preserveNullAndEmptyArrays": true } },
              {
                "$lookup":
                {
                  "from": "servicecharges",
                  "localField": "serviceCharge",
                  "foreignField": "_id",
                  "as": "serviceCharge"
                }
              },
              { "$unwind": { "path": "$serviceCharge", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacesell"
          },
        },
        { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "createdBy",
            "foreignField": "_id",
            "as": "createdBy"
          }
        },
        { "$unwind": { "path": "$createdBy", "preserveNullAndEmptyArrays": true } },
        {
          $project:
          {
            _id: 0,
            sell: {
              _id: {
                $ifNull: ["$marketplacesell._id", null]
              },
              currencyDefault: {
                _id: { $ifNull: ["$marketplacesell.currencyDefault._id", null] },
                currencyName: { $ifNull: ["$marketplacesell.currencyDefault.currencyName", null] },
                image: { $ifNull: ["$marketplacesell.currencyDefault.image", null] },
                symbol: { $ifNull: ["$marketplacesell.currencyDefault.symbol", null] },
                addressCoin: { $ifNull: ["$marketplacesell.currencyDefault.addressCoin", null] }
              },
              priceCurrency: {
                $ifNull: ["$marketplacesell.priceCurrency", null]
              },
              iconCurrency: {
                $ifNull: ["$marketplacesell.currencyDefault.image", null]
              },
              iconStablecoin: {
                $ifNull: ["$marketplacesell.currencyStablecoin.image", null]
              },
              serviceCharge: {
                $ifNull: ["$marketplacesell.serviceCharge.serviceCharge", null]
              },
              creatorFee: {
                $ifNull: ["$marketplacesell.serviceCharge.creatorFee", null]
              },
              ending: {
                $ifNull: [{ $toLong: "$marketplacesell.ending" }, null]
              }
            },
            bundle: {
              _id: "$_id",
              name: "$name",
              description: "$description",
              image: "$image",
              createdAt: { $toLong: "$createdAt" },
              nameOwner: "$createdBy.name",
              imageOwner: "$createdBy.image",
              createdId: "$createdBy._id"
            },
            item: {
              '$map': {
                'input': '$marketplaceitem',
                'as': 'marketplaceitem',
                'in': {
                  _id: '$$marketplaceitem._id',
                  name: '$$marketplaceitem.name',
                  description: '$$marketplaceitem.description',
                  image: ['$$marketplaceitem.urlImage'],
                  contractAddress: '$$marketplaceitem.contractAddress',
                  chain: {
                    _id: '$$marketplaceitem.chain._id',
                    name: '$$marketplaceitem.chain.name',
                    image: '$$marketplaceitem.chain.image'
                  },
                  tag: {
                    $map: {
                      input: '$$marketplaceitem.tag',
                      as: 'tag',
                      in: {
                        _id: { $toString: '$$tag._id' },
                        name: '$$tag.name'
                      }
                    }
                  },
                  collection: {
                    id: {
                      $ifNull: ["$$marketplaceitem.collection._id", null]
                    },
                    name: {
                      $ifNull: ["$$marketplaceitem.collection.name", null]
                    },
                    slugName: {
                      $ifNull: ["$$marketplaceitem.collection.slugName", null]
                    },
                  },
                  tokenStandard: '$$marketplaceitem.tokenStandard',
                  tokenId: '$$marketplaceitem.tokenId',
                  amount: '$$marketplaceitem.amount',
                  createdAt: { $toLong: '$$marketplaceitem.createdAt' },
                },
              }
            }
          }
        }]
      )
      // Set isOwner to return
      if (result[0]) {
        isOwner = result[0].bundle.createdId.equals(data.userId);
      }
    }

    // Calculate and set stablecoin prices.
    if (result[0]) {
      if (result[0].sell.currencyDefault.symbol != 'USDT' && result[0].sell.currencyDefault.symbol != null) {
        const getPrice = await getPriceRedis(result[0].sell.currencyDefault.symbol, 'USDT', 'kucoin')
        const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[0].sell.priceCurrency)).toFixed(2)
        getPrice ? result[0].sell.priceStablecoin = calPriceStablecoin.toString() : null
      }
    }

    return {
      isBundle: isBundle,
      isOwner: isOwner,
      data: result[0] ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMarketPlaceItemForBundle = async (data: IListMarketPlaceItemForBundle) => {
  try {
    let query: IQueryItem = {}
    const page: number = data && data.page ? data.page : 0
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Count marketplace items.
    const count = await MarketplaceItemModel.aggregate(
      [
        {
          $match: {
            sellerId: data.userId,
            $or: [
              { tokenStandard: { $ne: "ERC-721" } },
              { $and: [{ tokenStandard: "ERC-721" }, { bundle: null }] }
            ]
          }
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "sellerId",
            "foreignField": "_id",
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
        {
          $project:
          {
            _id: "$_id",
            name: "$name",
            image: "$urlImage",
            tokenId: "$tokenId",
            tokenStandard: "$tokenStandard",
            nameOwner: "$profile.name",
          }
        },
        {
          $match: query
        },
        {
          $count: "total"
        }
      ]
    )
    // Get list of marketplace items.
    const result = await MarketplaceItemModel.aggregate(
      [
        {
          $match: {
            sellerId: data.userId,
            $or: [
              { tokenStandard: { $ne: "ERC-721" } },
              { $and: [{ tokenStandard: "ERC-721" }, { bundle: null }] }
            ]
          }
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "sellerId",
            "foreignField": "_id",
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
        {
          $project:
          {
            _id: "$_id",
            name: "$name",
            image: "$urlImage",
            tokenId: "$tokenId",
            tokenStandard: "$tokenStandard",
            nameOwner: "$profile.name",
          }
        },
        {
          $match: query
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
      ]
    )

    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createMarketPlaceItem,
  createMarketPlaceBundle,
  updateMarketPlaceItem,
  updateMarketPlaceBundle,
  listMarketPlaceItem,
  deleteMarketPlaceBundle,
  deleteMarketPlaceItem,
  listMarketPlaceBundle,
  listMarketPlaceSellActive,
  listMarketPlaceSellInActive,
  detailSellMarketPlace,
  listMarketPlaceItemForBundle,
}