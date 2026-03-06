import MarketplaceCollectionModel from "../../models/marketplaceCollection"
import MarketplaceSellModel from "../../models/marketplaceSell"
import TagModel from "../../models/tag"
import {
  checkUrlImage,
} from "../../helpers/validateFunction"
import {
  IListOwnerMarketplaceCollection,
  IDetailMarketplaceCollection,
  IUpdateMarketplaceCollection,
  IListItemCollection,
} from "../../types/marketplaceCollection"
import {
  checkSorting
} from "../../utils/marketplace/marketplaceSell"
import {
  IS_SC_STATUS,
  SORT,
  COLLECTION_LIMIT
} from "../../consts/marketplace"
import {
  FEATURE
} from "../../consts/feature"
import {
  sortMarketplace
} from "../../helpers/marketplace"
import { prepareQuery } from "../../helpers/query"
import { getPriceRedis } from "../../helpers/waiting"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listOwnerMarketplaceCollection = async (data: IListOwnerMarketplaceCollection) => {
  try {
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const count: number = await MarketplaceCollectionModel.countDocuments({ owner: data.address })
    const result = await MarketplaceCollectionModel.find({ owner: data.address })
      .populate({
        path: 'chain',
        select: '-_id name image'
      })
      .select({
        _id: 1,
        chain: 1,
        tokenStandard: 1,
        name: 1,
        logo: 1,
        slugName: 1,
        contractAddress: '$address'
      })
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .lean()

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

const detailMarketplaceCollection = async (data: IDetailMarketplaceCollection) => {
  try {
    // Get details from collection.
    const result = await MarketplaceCollectionModel.aggregate([{
      $match: {
        slugName: data.slugname
      }
    },
    // Get currency
    {
      "$lookup":
      {
        "from": "stablecoins",
        "localField": "chain",
        "foreignField": "chain",
        "pipeline": [{
          "$lookup":
          {
            "from": "features",
            "localField": "feature",
            "foreignField": "_id",
            "as": "feature"
          }
        },
        { "$unwind": { "path": "$feature", "preserveNullAndEmptyArrays": true } },
        {
          $match: {
            "feature.name": FEATURE[0],
            isActive: true
          }
        },
        { "$group": { "_id": null, symbols: { $push: "$symbol" } } }, {
          $project: {
            symbols: 1
          }
        }
        ],
        "as": "currency"
      },
    },
    { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
    // Get Chain's detail
    {
      "$lookup":
      {
        "from": "chains",
        "localField": "chain",
        "foreignField": "_id",
        "pipeline": [{
          "$project": {
            "name": 1
          }
        }],
        "as": "chain"
      },
    },
    { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
    // Get Owner's detail
    {
      "$lookup":
      {
        "from": "profiles",
        "localField": "owner",
        "foreignField": "address",
        "pipeline": [{
          "$project": {
            name: 1,
          }
        }],
        "as": "ownerDetail"
      },
    },
    { "$unwind": { "path": "$ownerDetail", "preserveNullAndEmptyArrays": true } },
    // Get tag's name
    {
      "$lookup":
      {
        "from": "tags",
        "localField": "tag",
        "foreignField": "_id",
        "pipeline": [{
          "$project": {
            _id: 1,
            name: 1
          }
        }],
        "as": "tag"
      },
    },
    {
      $project: {
        chain: {
          name: "$chain.name"
        },
        currency: {
          $ifNull: ["$currency.symbols", []]
        },
        contractAddress: "$address",
        tokenStandard: "$tokenStandard",
        name: "$name",
        symbol: "$symbol",
        description: "$description",
        logo: "$logo",
        banner: "$banner",
        tag: '$tag',
        slugName: "$slugName",
        owner: {
          name: { $ifNull: ["$ownerDetail.name", null] },
          address: { $ifNull: ["$owner", null] }
        }
      }
    }
    ])

    return {
      data: result[0] ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateMarketplaceCollection = async (data: IUpdateMarketplaceCollection) => {
  try {
    const marketplaceData = await MarketplaceCollectionModel.findOne({
      _id: data._id
    }).select({ name: 1, slugName: 1, owner: 1 }).lean()
    if (marketplaceData.owner != data.address) {
      throw `You are not the owner.`
    }

    const foundDuplicateName = await MarketplaceCollectionModel.findOne({
      name: data.name,
      _id: { $ne: data._id }
    }).select({ _id: 1 }).lean()

    if (foundDuplicateName) {
      throw `Invalid name duplicate.`
    }

    const foundDuplicateSlugName = await MarketplaceCollectionModel.findOne({
      slugName: data.slugName,
      _id: { $ne: data._id }
    }).select({ _id: 1 }).lean()

    if (foundDuplicateSlugName) {
      throw `Invalid slugName duplicate.`
    }

    if (data.logo) {
      await checkUrlImage(data.logo.toString())
    }
    if (data.banner) {
      await checkUrlImage(data.banner.toString())
    }

    const dateTime = new Date().getTime()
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

    await MarketplaceCollectionModel.findOneAndUpdate({
      _id: ObjectId(data._id.toString()),
    }, {
      name: data.name,
      description: data.description,
      logo: data.logo,
      banner: data.banner,
      isOwnerUpdated: true,
      tag: [...data.tag, ...newTag],
      slugName: data.slugName,
      updatedAt: dateTime
    }, { new: true })

    return {
      data: {
        message: `The updated collection successfully.`
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listItemCollection = async (data: IListItemCollection) => {
  try {
    let query: any = {}
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? await sortMarketplace(data.sort, true) : { createdAt: -1 }
    const collation = (data.sort != SORT[0] && data.sort != SORT[1] && data.sort != SORT[2] && data.sort != SORT[6])
      ? JSON.parse('{"locale": "en_US", "numericOrdering": true}') : {}
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Check if sorting is valid.
    if (!await checkSorting(data.sort)) {
      throw `sort is invalid.`
    }

    // // Filter active,isBuy and ending
    let isActive = true
    query["sell.isBuy"] = false
    if (data.sort && data.sort == SORT[1]) {
      isActive = false
      query["sell.isBuy"] = true
    }
    if (data.sort && data.sort == SORT[2]) {
      query["sell.ending"] = { '$gte': new Date().getTime() }
    }
    // Filter item name
    let search: any = { $match: {} }
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          'item.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
        }
      }
    }
    // Filter slug name
    let searchSlugName: any = { $match: {} }
    if (
      data &&
      data.slugName
    ) {
      searchSlugName = {

        $match: {
          $or: [
            { 'marketplaceitem.collection.slugName': { '$regex': await prepareQuery(data.slugName), '$options': 'i' } },
            { 'marketplacebundle.itemInbundle.collection.slugName': { '$regex': await prepareQuery(data.slugName), '$options': 'i' } },
          ]
        }
      }
    }
    // Filter currencyDefault
    if (
      data &&
      data.currencyDefault
    ) {
      query["sell.defaultCurrency"] = { '$regex': await prepareQuery(data.currencyDefault), '$options': 'i' }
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
    // Filter scSell is not "Error"
    query["sell.scSell"] = { $ne: IS_SC_STATUS[1] }

    let searchChain: any = { $match: {} }
    if (data.chain) {
      searchChain = {
        $match: {
          'marketplaceitem.chain.name': { '$regex': await prepareQuery(data.chain), '$options': 'i' }
        }
      }
    }

    // Count marketplace item in sell.
    const count = await MarketplaceSellModel.aggregate(
      [
        {
          $match: { isActive: isActive, scSell: IS_SC_STATUS[2] }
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
                  "from": "marketplacecollections",
                  "localField": "contractAddress",
                  "foreignField": "address",
                  "let": { chain: "$chain" },
                  "pipeline": [
                    { "$match": { "$expr": { "$eq": ["$chain", "$$chain"] } } }
                  ],
                  "as": "collection"
                }
              },
              { "$unwind": { "path": "$collection", "preserveNullAndEmptyArrays": true } },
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
                  "from": "marketplaceitems",
                  "localField": "_id",
                  "foreignField": "bundle",
                  "pipeline": [
                    {
                      "$lookup":
                      {
                        "from": "marketplacecollections",
                        "localField": "address",
                        "foreignField": "contractAddress",
                        "as": "collection"
                      }
                    },
                    { "$unwind": { "path": "$collection", "preserveNullAndEmptyArrays": true } },
                    {
                      "$lookup":
                      {
                        "from": "profiles",
                        "localField": "sellerId",
                        "foreignField": "_id",
                        "as": "ownerItem"
                      }
                    },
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
                  ],
                  "as": "itemInbundle"
                }
              },
              { "$unwind": { "path": "$itemInbundle", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          ...searchSlugName
        },
        {
          ...searchChain
        },
        {
          $project:
          {
            _id: 0,
            sell: {
              _id: {
                $ifNull: ["$_id", null]
              },
              defaultCurrency: {
                $ifNull: ["$currencyDefault.symbol", null]
              },
              stablecoinCurrency: {
                $ifNull: ["$currencyStablecoin.symbol", null]
              },
              priceCurrency: {
                $ifNull: [{ $toDouble: "$priceCurrency" }, null]
              },
              defaultIcon: {
                $ifNull: ["$currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$currencyStablecoin.image", null]
              },
              scSell: {
                $ifNull: ["$scSell", null]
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
              stablecoinPrice: null
            },
            bundle: {
              _id: {
                $ifNull: ["$marketplacebundle._id", null]
              },
              name: {
                $ifNull: ["$marketplacebundle.name", null]
              },
              description: {
                $ifNull: ["$marketplacebundle.description", null]
              },
              image: {
                $ifNull: ["$marketplacebundle.image", null]
              },
              createdAt: {
                $ifNull: [{ $toLong: "$marketplacebundle.createdAt" }, null]
              },
            },
            item: {
              id: {
                $ifNull: ["$marketplaceitem._id", "$marketplacebundle.itemInbundle._id"]
              },
              name: {
                $ifNull: ["$marketplaceitem.name", "$marketplacebundle.itemInbundle.name"]
              },
              image: {
                $ifNull: ["$marketplaceitem.urlImage", "$marketplacebundle.itemInbundle.urlImage"]
              },
              tokenId: {
                $ifNull: ["$marketplaceitem.tokenId", "$marketplacebundle.itemInbundle.tokenId"]
              },
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", "$marketplacebundle.itemInbundle.name"]
              }
            },
            isBundle: { $cond: [{ $eq: ['$bundle', null] }, false, true] },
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
    // Get marketplace item list in sell.
    const result = await MarketplaceSellModel.aggregate(
      [
        {
          $match: { isActive: isActive, scSell: IS_SC_STATUS[2] }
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
                  "from": "marketplacecollections",
                  "localField": "contractAddress",
                  "foreignField": "address",
                  "let": { chain: "$chain" },
                  "pipeline": [
                    { "$match": { "$expr": { "$eq": ["$chain", "$$chain"] } } }
                  ],
                  "as": "collection"
                }
              },
              { "$unwind": { "path": "$collection", "preserveNullAndEmptyArrays": true } },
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
                  "from": "marketplaceitems",
                  "localField": "_id",
                  "foreignField": "bundle",
                  "pipeline": [
                    {
                      "$lookup":
                      {
                        "from": "marketplacecollections",
                        "localField": "address",
                        "foreignField": "contractAddress",
                        "as": "collection"
                      }
                    },
                    { "$unwind": { "path": "$collection", "preserveNullAndEmptyArrays": true } },
                    {
                      "$lookup":
                      {
                        "from": "profiles",
                        "localField": "sellerId",
                        "foreignField": "_id",
                        "as": "ownerItem"
                      }
                    },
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
                  ],
                  "as": "itemInbundle"
                }
              },
              { "$unwind": { "path": "$itemInbundle", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplacebundle"
          }
        },
        { "$unwind": { "path": "$marketplacebundle", "preserveNullAndEmptyArrays": true } },
        {
          ...searchSlugName
        },
        {
          ...searchChain
        },
        {
          $project:
          {
            _id: 0,
            sell: {
              _id: {
                $ifNull: ["$_id", null]
              },
              defaultCurrency: {
                $ifNull: ["$currencyDefault.symbol", null]
              },
              stablecoinCurrency: {
                $ifNull: ["$currencyStablecoin.symbol", null]
              },
              priceCurrency: {
                $ifNull: [{ $toDouble: "$priceCurrency" }, null]
              },
              defaultIcon: {
                $ifNull: ["$currencyDefault.image", null]
              },
              stablecoinIcon: {
                $ifNull: ["$currencyStablecoin.image", null]
              },
              scSell: {
                $ifNull: ["$scSell", null]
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
              stablecoinPrice: null
            },
            bundle: {
              _id: {
                $ifNull: ["$marketplacebundle._id", null]
              },
              name: {
                $ifNull: ["$marketplacebundle.name", null]
              },
              description: {
                $ifNull: ["$marketplacebundle.description", null]
              },
              image: {
                $ifNull: ["$marketplacebundle.image", null]
              },
              createdAt: {
                $ifNull: [{ $toLong: "$marketplacebundle.createdAt" }, null]
              },
            },
            item: {
              id: {
                $ifNull: ["$marketplaceitem._id", "$marketplacebundle.itemInbundle._id"]
              },
              name: {
                $ifNull: ["$marketplaceitem.name", "$marketplacebundle.itemInbundle.name"]
              },
              image: {
                $ifNull: ["$marketplaceitem.urlImage", "$marketplacebundle.itemInbundle.urlImage"]
              },
              tokenId: {
                $ifNull: ["$marketplaceitem.tokenId", "$marketplacebundle.itemInbundle.tokenId"]
              },
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", "$marketplacebundle.itemInbundle.name"]
              }
            },
            isBundle: { $cond: [{ $eq: ['$bundle', null] }, false, true] },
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
        getPrice ? result[i].sell.stablecoinPrice = calPriceStablecoin.toString() : null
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

const listMarketplaceCollection = async () => {
  try {
    const collectionList = await MarketplaceCollectionModel.aggregate([{
      $match: {
        isFulfill: true
      }
    }, {
      $sample: { size: COLLECTION_LIMIT }
    }, {
      $lookup:
      {
        "from": "chains",
        "localField": "chain",
        "foreignField": "_id",
        "pipeline": [{
          "$project": {
            "name": 1,
            "image": 1
          }
        }],
        "as": "chain"
      },
    },
    { $unwind: { "path": "$chain", "preserveNullAndEmptyArrays": true } },
    {
      $project: {
        chain: {
          name: "$chain.name",
          image: "$chain.image"
        },
        tokenStandard: "$tokenStandard",
        name: "$name",
        logo: "$logo",
        slugName: "$slugName"
      }
    }
    ])
    return {
      data: collectionList
    }
  }
  catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listOwnerMarketplaceCollection,
  detailMarketplaceCollection,
  updateMarketplaceCollection,
  listItemCollection,
  listMarketplaceCollection
}