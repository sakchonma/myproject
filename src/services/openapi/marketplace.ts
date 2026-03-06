import MarketplaceItemModel from "../../models/marketplaceItem"
import MarketplaceSellModel from "../../models/marketplaceSell"
import MarketplaceHistoryModel from "../../models/marketplaceHistory"
import ChainModel from "../../models/chain"
import TagModel from "../../models/tag"
import StableCoinModel from "../../models/stableCoin"
import ServiceChargeModel from "../../models/serviceCharge"
import ProfileModel from "../../models/profile"
import MarketplaceOfferModel from "../../models/marketplaceOffer"
import MarketplaceBuyModel from "../../models/marketplaceBuy"
import MarketplaceHistoryOfferModel from "../../models/marketplaceHistoryOffer"
import MarketplaceHistoryTransferModel from "../../models/marketplaceHistoryTransfer"
import MarketplaceCollectionModel from "../../models/marketplaceCollection"
import MarketplaceHistoryBuyModel from "../../models/marketplaceHistoryBuy"
import MarketplaceHistorySellModel from "../../models/marketplaceHistorySell"
import EventModel from "../../models/event"
import {
  ICreateItemSeller,
  IListItemSellActive,
  IQueryItemSellerActive,
  IDetailMarketPlaceSell,
  IUpdateSellerItem,
  ICancelMarketPlaceSell,
  ICreateMarketPlaceBuy,
  ICreateCounterSeller,
  IAcceptMarketPlaceOffer,
  ICreateCounterBuyer,
  IUpdateMarketPlaceOffer,
  IAcceptBuyerOffer,
  IListOfferReceived,
  ICreateMarketPlaceOffer,
  IListItemHistory,
  IListMarketPlaceOfferSend,
  IListMarketPlaceOfferCompleted,
  IDetailCollection,
  IListOwnerCollection,
  IListMarketPlaceHistoryBuy,
  IDetailMarketPlaceOffer,
  IListMarketPlaceSellHistory,
  IListMarketPlaceOfferHistory,
  IListMarketplaceItemInventory,
  IListMarketPlaceOfferDetail,
  IListItemCollection,
  IListMarketPlace
} from "../../types/marketplaceOpenApi"
import {
  checkTypeSell,
  validateDateTime,
  checkSorting
} from "../../utils/marketplace/marketplaceSell"
import {
  TYPE_SELL,
  TOKEN_STANDARD,
  EVENT_NAME,
  IS_SC_STATUS,
  SORT,
  OFFER_STATUS,
  WAITING_SORT
} from "../../consts/marketplace"
import {
  getEventId,
  sortMarketplace
} from "../../helpers/marketplace"
import {
  checkTokenStandard
} from "../../utils/marketplace/marketplaceItem"
import {
  FEATURE
} from "../../consts/feature"
import { prepareQuery } from "../../helpers/query"
import { getPriceRedis } from "../../helpers/waiting"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createItemSeller = async (data: ICreateItemSeller) => {
  try {
    const dateTime = new Date().getTime()
    if (!TYPE_SELL.includes(data.typeSell)) {
      throw `Invalid type sell`
    }
    const foundChain = await ChainModel.findOne({ name: { $regex: new RegExp(`^${data.chain}$`), $options: 'i' } }).lean()
    if (!foundChain) {
      throw `The chain not found!.`
    }
    if (!await checkTokenStandard(data.tokenStandard)) {
      throw `The tokenStandard is invalid.`
    }
    let profileData = await ProfileModel.findOne({ address: data.sellerAddress }).lean()
    if (!profileData) {
      const newProfile: any = new ProfileModel({
        address: data.sellerAddress,
        isVerify: false,
        withinOrganization: data.userId,
        createdAt: dateTime,
        updatedAt: dateTime,
      })
      profileData = await newProfile.save()
    }
    else {
      const checkProfileOrganization = await ProfileModel.findOne({ address: data.sellerAddress, withinOrganization: data.userId }).lean()
      if (!checkProfileOrganization) {
        await ProfileModel.findOneAndUpdate({ address: data.sellerAddress }, { $push: { withinOrganization: data.userId }, updatedAt: dateTime })
      }
    }

    // Get id all tags
    let allTagsId = []
    if (data.tag) {
      // Create new tag
      for (let i = 0; i < data.tag.length; i++) {
        const duplicateTag = await TagModel.findOne({
          name: { $regex: new RegExp(`^${data.tag[i]}$`), $options: 'i' }
        }).lean()
        // check name duplicate
        if (duplicateTag) {
          //use _id from tag found
          allTagsId.push(duplicateTag._id)
        } else {
          //create new tag
          const saveTag = new TagModel({
            name: data.tag[i],
            active: true,
            profile: profileData._id,
            createdAt: dateTime,
            updatedAt: dateTime,
          })
          await saveTag.save()
          allTagsId.push(saveTag._id)
        }
      }
    }

    // Create a new MarketplaceItem and save it to DB.
    const newItemId = new ObjectId()
    const newItem: any = new MarketplaceItemModel({
      _id: newItemId,
      chain: foundChain._id,
      contractAddress: data.contractAddress,
      tokenStandard: data.tokenStandard,
      tokenId: data.tokenId,
      name: data.name,
      description: data.description,
      urlImage: data.urlImage,
      tag: allTagsId,
      sellerId: profileData._id,
      withinOrganization: data.userId,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newItem.save()

    const eventIdItem = await getEventId(EVENT_NAME[0])
    const historyItemData = new MarketplaceHistoryModel({
      item: newItemId,
      event: eventIdItem,
      ipAddress: data.ipAddress,
      profile: profileData._id,
      createdAt: dateTime,
    })
    await historyItemData.save()

    // Check type sell is valid
    if (!await checkTypeSell(data.typeSell)) {
      throw `The sell type is invalid.`
    }
    // Check currencyDefault is exists
    const stableCoinData = await StableCoinModel.findOne({ symbol: { $regex: new RegExp(`^${data.currencyDefault}$`), $options: 'i' }, feature: data.featureId }).lean()
    if (!stableCoinData) {
      throw `The system does not support this currency yet.`
    }
    // if typeSell is timedAuction validate ending
    if (data.typeSell == TYPE_SELL[1]) {
      await validateDateTime(data.ending)
    }
    // Check tokenStandard conditions ("ERC-721", "ERC-1155")
    if (data.tokenStandard == TOKEN_STANDARD[0] && data.amount > 1) {
      throw `The number of NFT types supplied is invalid.`
    }

    const eventIdSell = await getEventId(EVENT_NAME[6])
    const serviceChargeId = await ServiceChargeModel.findOne({ event: eventIdSell }).select({ _id: 1 }).lean()
    // Create a new MarketplaceSell and save it to DB.
    const resultSell: any = new MarketplaceSellModel({
      item: newItemId,
      bundle: null,
      typeSell: data.typeSell,
      txHash: data.txHash,
      priceCurrency: data.priceCurrency,
      currencyDefault: stableCoinData._id,
      serviceCharge: serviceChargeId._id,
      ending: data.ending,
      scSell: IS_SC_STATUS[0],
      sellerId: profileData._id,
      chain: foundChain ? foundChain._id : null,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await resultSell.save()

    // Create a new MarketplaceHistory and save it to DB.
    const historySellData = new MarketplaceHistoryModel({
      item: newItemId,
      sell: resultSell._id,
      event: eventIdSell,
      price: resultSell.priceCurrency,
      currency: resultSell.currencyDefault,
      statusSc: 'Pending',
      ipAddress: data.ipAddress,
      profile: profileData._id,
      createdAt: new Date(),
    })
    await historySellData.save()

    // Create Marketplace Collection
    const findCollection = await MarketplaceCollectionModel.findOne({ address: data.contractAddress, chain: foundChain._id }).select({ _id: 1 }).lean()
    if (!findCollection) {
      const collectionData = new MarketplaceCollectionModel({
        address: data.contractAddress,
        tokenStandard: data.tokenStandard,
        chain: foundChain._id,
        isFulfill: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      await collectionData.save()
    }

    return {
      status: true,
      message: "The transaction has been successfully created. The system will take some time to process."
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listItemSellerActive = async (data: IListItemSellActive) => {
  try {
    let query: IQueryItemSellerActive = {}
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
    // Filter scSell is not "Error"
    query["sell.scSell"] = { $ne: IS_SC_STATUS[1] }
    const profileData = await ProfileModel.findOne({ address: data.sellerAddress }).select({ _id: 1 }).lean()
    // Count marketplace item in sell.
    const count = await MarketplaceSellModel.aggregate(
      [
        {
          $match: { sellerId: profileData._id, isActive: isActive }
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
          $project:
          {
            _id: 0,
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
              priceStablecoin: null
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
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", null]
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
    // Get marketplace item list in sell.
    const result = await MarketplaceSellModel.aggregate(
      [
        {
          $match: { sellerId: profileData._id, isActive: isActive }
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
            ],
            "as": "marketplaceitem"
          }
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
        {
          $project:
          {
            _id: 0,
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
              view: {
                $ifNull: ["$view", null]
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
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", null]
              }
            },
            collection: {
              id: {
                $ifNull: ["$marketplaceitem.collection._id", null]
              },
              name: {
                $ifNull: ["$marketplaceitem.collection.name", null]
              },
            }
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
          $project: {
            view: 0
          }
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

const detailMarketPlaceSell = async (data: IDetailMarketPlaceSell) => {
  try {
    let result = null
    let isOwner = false

    // Get details of a single item in sell.
    result = await MarketplaceSellModel.aggregate(
      [{
        $match: {
          item: ObjectId(data.id.toString()),
          isActive: true,
          scSell: {
            $ne:
              IS_SC_STATUS[1]
          },
          $or: [{
            ending: null
          }, {
            ending: 0
          }, {
            ending:
              { '$gte': new Date() }
          }]
        }
      },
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
                "from": "profiles",
                "localField": "sellerId",
                "foreignField": "_id",
                "as": "sellerId"
              },
            },
            { "$unwind": { "path": "$sellerId", "preserveNullAndEmptyArrays": true } },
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
      { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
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
          "from": "servicecharges",
          "localField": "serviceCharge",
          "foreignField": "_id",
          "as": "serviceCharge"
        }
      },
      { "$unwind": { "path": "$serviceCharge", "preserveNullAndEmptyArrays": true } },
      {
        $project:
        {
          _id: 0,
          sell: {
            _id: "$_id",
            currencyDefault: {
              _id: "$currencyDefault._id",
              currencyName: "$currencyDefault.currencyName",
              image: "$currencyDefault.image",
              symbol: "$currencyDefault.symbol",
              addressCoin: "$currencyDefault.addressCoin"
            },
            currencyStablecoin: "$currencyStablecoin.symbol",
            priceCurrency: "$priceCurrency",
            iconCurrency: "$currencyDefault.image",
            iconStablecoin: "$currencyStablecoin.image",
            typeSell: "$typeSell",
            serviceCharge: {
              $ifNull: ["$serviceCharge.serviceCharge", null]
            },
            creatorFee: {
              $ifNull: ["$serviceCharge.creatorFee", null]
            },
            scSellId: "$scSellId",
            ending: { $toLong: "$ending" },
            updatedAt: { $toLong: "$updatedAt" },
            view: "$view",
            sellerId: "$sellerId",
            scSell: "$scSell",
            isUnsupportedToken: {
              $ifNull: ["$isUnsupportedToken", true]
            }
          },
          item: {
            _id: "$marketplaceitem._id",
            name: "$marketplaceitem.name",
            description: "$marketplaceitem.description",
            image: ["$marketplaceitem.urlImage"],
            contractAddress: "$marketplaceitem.contractAddress",
            chain: {
              _id: "$marketplaceitem.chain._id",
              name: "$marketplaceitem.chain.name",
              image: "$marketplaceitem.chain.image"
            },
            tag: {
              '$map': {
                'input': '$marketplaceitem.tag',
                'as': 'tag',
                'in': {
                  _id: '$$tag._id',
                  name: '$$tag.name',
                },
              }
            },
            collection: {
              id: {
                $ifNull: ["$marketplaceitem.collection._id", null]
              },
              name: {
                $ifNull: ["$marketplaceitem.collection.name", null]
              },
              slugName: {
                $ifNull: ["$marketplaceitem.collection.slugName", null]
              },
            },
            tokenStandard: "$marketplaceitem.tokenStandard",
            tokenId: "$marketplaceitem.tokenId",
            amount: "$marketplaceitem.amount",
            nameOwner: "$marketplaceitem.sellerId.name",
            imageOwner: "$marketplaceitem.sellerId.image",
            createdAt: { $toLong: "$marketplaceitem.createdAt" },
          },
        }
      }]
    )

    const dateTime = new Date().getTime()
    // Calculate priceStablecoin for each sell items.
    if (result[0]) {
      if (result[0].sell.currencyDefault.symbol != 'USDT' && result[0].sell.currencyDefault.symbol != null) {
        const getPrice = await getPriceRedis(result[0].sell.currencyDefault.symbol, 'USDT', 'kucoin')
        const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[0].sell.priceCurrency)).toFixed(2)
        getPrice ? result[0].sell.priceStablecoin = calPriceStablecoin.toString() : null
      }
      // Check if the user is the owner of the item.
      const profileData = await ProfileModel.findOne({ address: data.address }).lean()
      let profileToCheck = profileData ? profileData._id : null
      isOwner = result[0].sell.sellerId.equals(profileToCheck);

      // Count view
      await MarketplaceSellModel.findOneAndUpdate(
        { _id: result[0].sell._id },
        {
          $inc: {
            view: 1
          },
          updatedAt: dateTime,
        })
    }

    return {
      isOwner: isOwner,
      data: result[0] ? result[0] : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateSellerItem = async (data: IUpdateSellerItem) => {
  try {
    // Check currencyDefault is exists
    const chainData = ChainModel.findOne({ _id: data.currencyDefault })
    if (!chainData) {
      throw `The currency not found!, Please try again.`
    }
    // Validate ending must be greater than today
    if (data.ending != 0) {
      await validateDateTime(data.ending)
    }
    // Check sell data is exists
    const dataSell = await MarketplaceSellModel.findOne({ _id: data.sellId }).lean()
    if (!dataSell) {
      throw `Sell id is not found!. Please try again.`
    }
    // Check owner of marketplace sell
    const profileData = await ProfileModel.findOne({ address: data.sellerAddress, withinOrganization: data.userId }).select({ _id: 1 }).lean()
    if (!profileData) {
      throw `Unable to update because permissions are invalid!. Please try again.`
    }
    // Prepare sell data to save
    const dataToSave = {
      typeSell: (!data.ending) ? TYPE_SELL[0] : TYPE_SELL[1],
      currencyDefault: data.currencyDefault ? data.currencyDefault : dataSell.currencyDefault,
      priceCurrency: data.priceCurrency ? data.priceCurrency : dataSell.priceCurrency,
      ending: (!data.ending) ? null : data.ending,
      txHashPrice: data.txHashPrice ? data.txHashPrice : null,
      txHashTime: data.txHashTime ? data.txHashTime : null,
      scPrice: data.txHashPrice ? IS_SC_STATUS[0] : null,
      scTime: data.txHashTime ? IS_SC_STATUS[0] : null,
      createdAt: new Date().getTime(),
      updatedAt: new Date().getTime()
    }
    // Update sell data in DB
    const result = await MarketplaceSellModel.findOneAndUpdate(
      {
        _id: data.sellId,
        sellerId: profileData._id
      },
      dataToSave
      , { new: true })
    if (!result) {
      throw `This sellerAddress is not the owner.`
    }
    await MarketplaceOfferModel.updateMany({
      sell: ObjectId(data.sellId.toString())
    }, {
      $set: {
        isActive: false,
      }
    })

    const eventId = await getEventId(EVENT_NAME[7])
    // Create a new MarketplaceHistory and save it to DB.
    const historyData = new MarketplaceHistoryModel({
      item: dataSell.item ? dataSell.item : null,
      sell: result._id,
      event: eventId,
      price: dataToSave.priceCurrency,
      currency: dataToSave.currencyDefault,
      statusSc: 'Pending',
      ipAddress: data.ipAddress,
      profile: profileData._id,
      createdAt: new Date(),
    })
    await historyData.save()

    return {
      data: {
        currencyDefault: result.currencyDefault,
        priceCurrency: result.priceCurrency,
        ending: new Date(data.ending).getTime(),
        txHashPrice: result.txHashPrice,
        txHashTime: result.txHashTime,
        scPrice: result.scPrice,
        scTime: result.scTime,
        updatedAt: new Date(result.updatedAt).getTime(),
        message: `The transaction has been successfully updated. The system will take some time to process.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const cancelSellerItem = async (data: ICancelMarketPlaceSell) => {
  try {
    // Check sell is exists
    const dataSell = await MarketplaceSellModel.findOne({ _id: data.sellId }).select({ _id: 1, sellerId: 1, item: 1 }).lean()
    if (!dataSell) {
      throw `Sell id is not found!. Please try again.`
    }
    // Check owner of marketplace sell
    const profileData = await ProfileModel.findOne({ address: data.sellerAddress, withinOrganization: data.userId }).select({ _id: 1 }).lean()
    if (!profileData) {
      throw `Unable to update because permissions are invalid!. Please try again.`
    }
    // Update sell data in DB
    const result = await MarketplaceSellModel.findOneAndUpdate(
      {
        _id: data.sellId,
        sellerId: profileData._id
      }, {
      txHashCancel: data.txHashCancel,
      scCancel: IS_SC_STATUS[0],
      updatedAt: new Date().getTime()
    }, { new: true })

    if (!result) {
      throw `This sellerAddress is not the owner.`
    }

    const eventId = await getEventId(EVENT_NAME[8])
    // Create a new MarketplaceHistory and save it to DB.
    const historyData = new MarketplaceHistoryModel({
      item: dataSell.item,
      sell: result._id,
      event: eventId,
      price: result.priceCurrency,
      currency: result.currencyDefault,
      statusSc: 'Pending',
      ipAddress: data.ipAddress,
      profile: profileData._id,
      createdAt: new Date(),
    })
    await historyData.save()

    return {
      data: {
        txHashCancel: result.txHashCancel,
        updatedAt: new Date(result.updatedAt).getTime(),
        message: `The transaction has been successfully cancel. The system will take some time to process.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createMarketPlaceBuy = async (data: ICreateMarketPlaceBuy) => {
  try {
    let profileId = null
    const dateTime = new Date().getTime()

    // Check profile
    const profileData = await ProfileModel.findOne({ address: data.buyerAddress }).lean()
    if (!profileData) {
      const newProfileId = new ObjectId()
      const newProfile: any = new ProfileModel({
        address: data.buyerAddress,
        isVerify: false,
        withinOrganization: data.userId,
        createdAt: dateTime,
        updatedAt: dateTime,
      })
      await newProfile.save()
      profileId = newProfileId
    }
    else {
      const checkProfileOrganization = await ProfileModel.findOne({ address: data.buyerAddress, withinOrganization: data.userId }).lean()
      if (!checkProfileOrganization) {
        await ProfileModel.findOneAndUpdate({ address: data.buyerAddress }, { $push: { withinOrganization: data.userId }, updatedAt: dateTime })
      }
      profileId = profileData._id
    }

    // Check conditions in sell
    const dataMarketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(data.sellId.toString())
    }).select({ isBuy: 1, isActive: 1, priceCurrency: 1, currencyDefault: 1, scSell: 1, item: 1 }).lean()
    if (!dataMarketSell) {
      throw `sellId is not found`
    }
    if (dataMarketSell.item != data.itemId) {
      throw `The item id does not match the sell id`
    }
    if (dataMarketSell.isBuy == true) {
      throw `The item have sold out`
    }
    if (dataMarketSell.isActive == false) {
      throw `The item not available`
    }

    // Check if not exists in buy
    const dataMarketBuy = await MarketplaceBuyModel.findOne({ sell: data.sellId }).lean()
    if (dataMarketBuy && dataMarketSell.scSell != IS_SC_STATUS[1]) {
      throw `Can't buy this order now!`
    }

    // Create new MarketplaceBuy
    const result: any = new MarketplaceBuyModel({
      item: data.itemId,
      sell: data.sellId,
      txHash: data.txHash,
      scBuy: IS_SC_STATUS[0],
      buyer: profileId,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[9])

    const historyData = new MarketplaceHistoryModel({
      item: data.itemId,
      buy: result._doc._id,
      event: eventId,
      price: dataMarketSell.priceCurrency,
      currency: dataMarketSell.currencyDefault,
      to: profileId,
      statusSc: "Pending",
      messageSc: "message",
      ipAddress: data.ipAddress,
      profile: profileId,
      createdAt: dateTime,
    })
    await historyData.save()

    return {
      data: {
        ...result._doc,
        message: `The transaction hash has been saved successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createMarketPlaceOffer = async (data: ICreateMarketPlaceOffer) => {
  try {
    const dateTime = new Date().getTime()
    // Check profile buyer by address
    const profileData = await ProfileModel.findOne({ address: data.buyerAddress }).lean()
    if (!profileData) {
      const newProfile: any = new ProfileModel({
        address: data.buyerAddress,
        isVerify: false,
        withinOrganization: data.userId,
        createdAt: dateTime,
        updatedAt: dateTime,
      })
      await newProfile.save()
    }
    else {
      const checkProfileOrganization = await ProfileModel.findOne({ address: data.buyerAddress, withinOrganization: data.userId }).lean()
      if (!checkProfileOrganization) {
        await ProfileModel.findOneAndUpdate({ address: data.buyerAddress }, { $push: { withinOrganization: data.userId }, updatedAt: dateTime })
      }
    }

    // Check conditions in marketplace sell
    const marketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(data.sellId.toString())
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1, sellerId: 1, item: 1 }).lean()

    if (!marketSell) {
      throw `sellId is not found`
    }
    if (marketSell.item != data.itemId) {
      throw `The item id does not match the sell id`
    }
    if (marketSell.isBuy == true) {
      throw `The item is sold out`
    }
    if (marketSell.isActive == false) {
      throw `The item is not available`
    }
    if (!marketSell.currencyDefault) {
      throw `currencyDefault is not found`
    }
    if (marketSell.isBuy == true) {
      throw ` The item has been sold`
    }

    // Get item data and check if available
    const marketItem = await MarketplaceItemModel.findOne({
      _id: ObjectId(data.itemId.toString())
    }).select({ _id: 1, active: 1 }).lean()
    if (!marketItem) {
      throw `item is not found`
    }
    if (marketItem.active == false) {
      throw `The item is not available`
    }

    // Create a new MarketplaceOffer.
    const offerId = new ObjectId()
    const result: any = new MarketplaceOfferModel({
      _id: offerId,
      item: data.itemId,
      bundle: null,
      currencyDefault: marketSell.currencyDefault,
      priceOffer: data.priceOffer,
      from: profileData._id,
      to: marketSell.sellerId,
      buyer: profileData._id,
      seller: marketSell.sellerId,
      role: 'Buyer',
      sell: data.sellId,
      isOffer: true,
      isScOffer: null,
      status: OFFER_STATUS[2],
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[10])

    const historyData = new MarketplaceHistoryModel({
      offer: result._id,
      item: data.itemId,
      bundle: null,
      sell: data.sellId,
      event: eventId,
      price: data.priceOffer,
      currency: marketSell.currencyDefault,
      to: marketSell.sellerId,
      ipAddress: data.ipAddress,
      profile: profileData._id,
      createdAt: dateTime,
    })
    await historyData.save()

    let arrayItem = []
    arrayItem.push(data.itemId)

    // Save data history offer
    const historyOfferData = new MarketplaceHistoryOfferModel({
      scStatus: null,
      item: arrayItem,
      bundle: null,
      from: profileData._id,
      to: marketSell.sellerId,
      sell: data.sellId,
      event: eventId,
      createdAt: dateTime,
      offer: result._id,
    })
    await historyOfferData.save()

    return {
      ...result._doc,
      message: `The offer was created to the marketplace successfully`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const acceptMarketPlaceOffer = async (data: IAcceptMarketPlaceOffer) => {
  try {
    const marketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(data.sell.toString())
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1 }).lean()

    // Validate Sell Data
    if (!marketSell) {
      throw `sellId is not found`
    }
    if (marketSell.isBuy == true) {
      throw `The item is sold out`
    }
    if (marketSell.isActive == false) {
      throw `The item is not available`
    }
    if (!marketSell.currencyDefault) {
      throw `currencyDefault is not found`
    }
    // find seller _id
    const fromProfile = await ProfileModel.findOne({
      address: data.sellerAddress
    }).select({ _id: 1, name: 1 }).lean()
    if (!fromProfile) {
      throw `profile 'from' is not found`
    }

    // find buyer _id
    const toProfile = await ProfileModel.findOne({
      address: data.buyerAddress
    }).select({ _id: 1, name: 1 }).lean()
    if (!toProfile) {
      throw `profile 'to' is not found`
    }

    // Validate Item
    const marketItem = await MarketplaceItemModel.findOne({
      _id: ObjectId(data.item.toString())
    }).select({ _id: 1, active: 1, sellerId: 1 }).lean()

    if (!marketItem) {
      throw `item is not found`
    }
    if (marketItem.active == false) {
      throw `The item is not available`
    }
    if (marketItem.active == false) {
      throw `The item is not available`
    }
    if (marketItem.sellerId.toString() != fromProfile._id.toString()) {
      throw `You are not an owner`
    }

    const offerId = new ObjectId()
    const dateTime = new Date().getTime()
    const result: any = new MarketplaceOfferModel({
      _id: offerId,
      item: data.item,
      currencyDefault: marketSell.currencyDefault,
      priceOffer: data.priceOffer,
      txHash: data.txHash,
      from: fromProfile._id,
      to: toProfile._id,
      buyer: toProfile._id,
      seller: fromProfile._id,
      role: 'Seller',
      sell: data.sell,
      isOffer: false,
      isScOffer: IS_SC_STATUS[0],
      status: OFFER_STATUS[0],
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[15])

    const historyData = new MarketplaceHistoryModel({
      offer: result._id,
      item: data.item,
      sell: data.sell,
      event: eventId,
      price: data.priceOffer,
      currency: marketSell.currencyDefault,
      to: toProfile._id,
      ipAddress: data.ipAddress,
      profile: fromProfile._id,
      createdAt: dateTime,
    })
    await historyData.save()

    // Save data history offer
    const historyOfferData = new MarketplaceHistoryOfferModel({
      scStatus: null,
      item: data.item,
      from: toProfile._id,
      to: toProfile._id,
      sell: data.sell,
      event: eventId,
      createdAt: dateTime,
      offer: result._id,
    })
    await historyOfferData.save()

    return {
      ...result._doc,
      message: `The counter offer was created for the marketplace. Please wait to confirm the transaction from the smart contract.`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createCounterSeller = async (data: ICreateCounterSeller) => {
  try {

    // Check Seller's profile
    const foundSeller: any = await ProfileModel.findOne({
      address: data.sellerAddress
    }).select({ _id: 1 }).lean()

    if (!foundSeller) {
      throw 'Seller is not found.'
    }

    const foundMarketSell = await MarketplaceSellModel.findOne({
      _id: data.sell
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1 }).lean()

    // Validate Sell
    if (!foundMarketSell) {
      throw `Sell's detail is not found.`
    }
    if (foundMarketSell.isBuy == true) {
      throw `The item is sold out.`
    }
    if (foundMarketSell.isActive == false) {
      throw `The item is not available.`
    }
    if (!foundMarketSell.currencyDefault) {
      throw `currencyDefault is not found.`
    }

    //Validate Item
    const foundMarketItem = await MarketplaceItemModel.findOne({
      _id: data.item
    }).select({ _id: 1, active: 1, sellerId: 1 }).lean()
    if (!foundMarketItem) {
      throw `The item is not found.`
    }
    if (foundMarketItem.active == false) {
      throw `The item is not available.`
    }
    if (foundMarketItem.sellerId.toString() != foundSeller._id.toString()) {
      throw `You are not an owner.`
    }

    // Check Buyer's profile
    const foundBuyer = await ProfileModel.findOne({
      address: data.buyerAddress
    }).select({ _id: 1 }).lean()
    if (!foundBuyer) {
      throw `Buyer is not found`
    }

    const offerId = new ObjectId()
    const dateTime = new Date().getTime()
    //Save data to marketplaceOffer
    const result: any = new MarketplaceOfferModel({
      _id: offerId,
      item: data.item,
      bundle: null,
      currencyDefault: foundMarketSell.currencyDefault,
      priceCounter: data.priceCounter,
      txHash: data.txHash,
      from: foundSeller._id,
      to: foundBuyer._id,
      buyer: foundBuyer._id,
      seller: foundSeller._id,
      role: 'Seller',
      sell: data.sell,
      isOffer: false,
      isScOffer: IS_SC_STATUS[0],
      status: OFFER_STATUS[0],
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[14])
    //Save History
    const historyData = new MarketplaceHistoryModel({
      offer: result._id,
      item: data.item,
      bundle: null,
      sell: data.sell,
      event: eventId,
      price: data.priceCounter,
      currency: foundMarketSell.currencyDefault,
      to: foundBuyer._id,
      ipAddress: data.ipAddress,
      profile: foundSeller._id,
      createdAt: dateTime,
    })
    await historyData.save()

    // Save data history offer
    const historyOfferData = new MarketplaceHistoryOfferModel({
      scStatus: null,
      item: [data.item],
      bundle: null,
      from: foundSeller._id,
      to: foundBuyer._id,
      sell: data.sell,
      event: eventId,
      createdAt: dateTime,
      offer: result._id,
    })
    await historyOfferData.save()

    return {
      message: `The counter offer was created for the marketplace. Please wait to confirm the transaction from the smart contract.`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createCounterBuyer = async (data: ICreateCounterBuyer) => {
  try {

    // Check Buyer's profile
    const foundBuyer: any = await ProfileModel.findOne({
      address: data.buyerAddress
    }).select({ _id: 1 }).lean()

    if (!foundBuyer) {
      throw 'Buyer is not found.'
    }

    const foundMarketSell = await MarketplaceSellModel.findOne({
      _id: data.sell
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1, sellerId: 1, item: 1 }).lean()

    // Validate Sell
    if (!foundMarketSell) {
      throw `Sell's detail is not found.`
    }
    if (foundMarketSell.item != data.item) {
      throw `The item id does not match the sell id`
    }
    if (foundMarketSell.isBuy == true) {
      throw `The item is sold out.`
    }
    if (foundMarketSell.isActive == false) {
      throw `The item is not available.`
    }
    if (!foundMarketSell.currencyDefault) {
      throw `currencyDefault is not found.`
    }

    //Validate Item
    const foundMarketItem = await MarketplaceItemModel.findOne({
      _id: data.item
    }).select({ _id: 1, active: 1, sellerId: 1 }).lean()
    if (!foundMarketItem) {
      throw `The item is not found.`
    }
    if (foundMarketItem.active == false) {
      throw `The item is not available.`
    }

    const offerId = new ObjectId()
    const dateTime = new Date().getTime()
    //Save data to marketplaceOffer
    const result: any = new MarketplaceOfferModel({
      _id: offerId,
      item: data.item,
      bundle: null,
      currencyDefault: foundMarketSell.currencyDefault,
      priceCounter: data.priceCounter,
      from: foundBuyer._id,
      to: foundMarketSell.sellerId,
      buyer: foundBuyer._id,
      seller: foundMarketSell.sellerId,
      role: 'Buyer',
      sell: data.sell,
      isOffer: true,
      isScOffer: null,
      status: OFFER_STATUS[1],
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[11])
    //Save History
    const historyData = new MarketplaceHistoryModel({
      offer: result._id,
      item: data.item,
      bundle: null,
      sell: data.sell,
      event: eventId,
      price: data.priceCounter,
      currency: foundMarketSell.currencyDefault,
      to: foundMarketSell.sellerId,
      ipAddress: data.ipAddress,
      profile: foundBuyer._id,
      createdAt: dateTime,
    })
    await historyData.save()

    // Save data history offer
    const historyOfferData = new MarketplaceHistoryOfferModel({
      scStatus: null,
      item: [data.item],
      bundle: null,
      from: foundBuyer._id,
      to: foundMarketSell.sellerId,
      sell: data.sell,
      event: eventId,
      createdAt: dateTime,
      offer: result._id
    })
    await historyOfferData.save()

    return {
      message: `The offer was created to the marketplace successfully.`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateMarketPlaceOffer = async (data: IUpdateMarketPlaceOffer) => {
  try {
    // Check conditions in marketplace offer
    const marketOffer = await MarketplaceOfferModel.findOne({
      _id: ObjectId(data.offer.toString()),
      isOffer: true,
      txHashCreate: null
    }).lean()

    if (!marketOffer) {
      throw `Offer is not found or Offer is invalid`
    }
    if (marketOffer.status != OFFER_STATUS[2]) {
      throw `Cannot update offer`
    }
    if (marketOffer.role != 'Buyer') {
      throw `Offer is invalid`
    }
    // find buyer _id
    const buyerProfile = await ProfileModel.findOne({
      address: data.buyerAddress
    }).select({ _id: 1, name: 1 }).lean()
    if (!buyerProfile) {
      throw `buyer is not found`
    }
    if (marketOffer.buyer.toString() != buyerProfile._id.toString()) {
      throw `You do not have permission to update this offer`
    }

    // Get item data and check if available
    const marketItem = await MarketplaceItemModel.findOne({
      _id: ObjectId(marketOffer.item.toString())
    }).select({ _id: 1, active: 1 }).lean()
    if (!marketItem.active) {
      `The item not available`
    }

    // Check conditions in marketplace sell
    const marketSell = await MarketplaceSellModel.findOne({
      _id: ObjectId(marketOffer.sell.toString())
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1, sellerId: 1, scCancel: 1, scSell: 1 }).lean()

    if (marketSell.isBuy) {
      throw `The item have sold out`
    }
    if (marketSell.scCancel && marketSell.scCancel == IS_SC_STATUS[2]) {
      throw `The item not available`
    }
    if (marketSell.scSell && marketSell.scSell != IS_SC_STATUS[2]) {
      throw `The item not available`
    }

    // Update MarketplaceOffer Data in DB
    const dateTime = new Date().getTime()
    const result: any = await MarketplaceOfferModel.findOneAndUpdate({
      _id: ObjectId(data.offer.toString()),
    }, {
      priceOffer: data.priceOffer,
      updatedAt: dateTime
    }, { new: true })

    const eventId = await getEventId(EVENT_NAME[13])

    const historyData = new MarketplaceHistoryModel({
      offer: ObjectId(data.offer.toString()),
      item: marketOffer.item,
      sell: marketOffer.sell,
      event: eventId,
      price: marketOffer.priceOffer ? marketOffer.priceOffer : marketOffer.priceCounter,
      currency: marketSell.currencyDefault,
      to: marketSell.sellerId,
      ipAddress: data.ipAddress,
      profile: buyerProfile._id,
      createdAt: dateTime,
    })
    await historyData.save()

    // Save data history offer
    const historyOfferData = new MarketplaceHistoryOfferModel({
      scStatus: null,
      item: marketOffer.item,
      from: buyerProfile._id,
      to: marketSell.sellerId,
      sell: marketOffer.sell,
      event: eventId,
      createdAt: dateTime,
      offer: ObjectId(data.offer.toString())
    })
    await historyOfferData.save()

    return {
      data: {
        ...result._doc,
        message: `The offer was updated to the marketplace successfully.`
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const acceptBuyerOffer = async (data: IAcceptBuyerOffer) => {
  try {

    // find seller _id
    const foundBuyer = await ProfileModel.findOne({
      address: data.buyerAddress
    }).select({ _id: 1, name: 1 }).lean()
    if (!foundBuyer) {
      throw `Buyer is not found.`
    }

    // Check conditions in marketplace offer
    const foundOffer = await MarketplaceOfferModel.findOne({
      _id: data.offer
    }).select({
      _id: 1, status: 1, isCompleted: 1, role: 1, to: 1, item: 1, sell: 1, priceOffer: 1, priceCounter: 1
    }).lean()

    if (!foundOffer) {
      throw `Offer is not found`
    }
    if (foundOffer.status == OFFER_STATUS[3] && foundOffer.isCompleted == true) {
      throw `Offer is already accepted`
    }
    if (foundOffer.role != 'Seller') {
      throw `Offer is invalid`
    }
    if (foundOffer.to.toString() != foundBuyer._id.toString()) {
      throw `You do not have permission to accept this offer`
    }

    // Get item data and check if available
    const foundItem = await MarketplaceItemModel.findOne({
      _id: foundOffer.item
    }).select({ _id: 1, active: 1 }).lean()
    if (!foundItem.active) {
      `The item is not available`
    }

    // Check conditions in marketplace sell
    const foundSell = await MarketplaceSellModel.findOne({
      _id: foundOffer.sell
    }).select({ isBuy: 1, isActive: 1, currencyDefault: 1, sellerId: 1, scCancel: 1, scSell: 1 }).lean()

    if (foundSell.isBuy) {
      throw `The item have sold out`
    }
    if (foundSell.scCancel && foundSell.scCancel == IS_SC_STATUS[2]) {
      throw `The item is not available`
    }
    if (foundSell.scSell && foundSell.scSell != IS_SC_STATUS[2]) {
      throw `The item is not available`
    }

    // Create a new MarketplaceBuy.
    const dateTime = new Date().getTime()
    const result: any = new MarketplaceBuyModel({
      item: foundOffer.item,
      bundle: null,
      sell: foundOffer.sell,
      scOffer: IS_SC_STATUS[0],
      txHashOffer: data.txHash,
      buyer: foundBuyer._id,
      offer: data.offer,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await result.save()

    const eventId = await getEventId(EVENT_NAME[12])

    const historyData = new MarketplaceHistoryModel({
      offer: data.offer,
      item: foundOffer.item,
      bundle: null,
      sell: foundOffer.sell,
      event: eventId,
      price: foundOffer.priceOffer ? foundOffer.priceOffer : foundOffer.priceCounter,
      currency: foundSell.currencyDefault,
      to: foundSell.sellerId,
      ipAddress: data.ipAddress,
      profile: foundBuyer._id,
      createdAt: dateTime,
    })
    await historyData.save()

    // Save data history offer
    const historyOfferData = new MarketplaceHistoryOfferModel({
      scStatus: null,
      item: [foundOffer.item],
      bundle: null,
      from: foundBuyer._id,
      to: foundSell.sellerId,
      sell: foundOffer.sell,
      event: eventId,
      createdAt: dateTime,
      offer: data.offer
    })
    await historyOfferData.save()

    return {
      data: {
        message: `The transaction hash has been saved successfully.`
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMarketPlaceOfferReceived = async (data: IListOfferReceived) => {
  try {
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":1}') : { createdAt: 1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    //Find user from address

    const foundUser = await ProfileModel.findOne({
      address: data.address
    }).select({ _id: 1 }).lean()

    if (!foundUser) {
      throw `Profile is not found.`
    }

    // Filter seller id
    let query: any = {}
    query.seller = foundUser._id

    let search: any = { $match: {} }
    // Filter item name
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          'marketplaceitem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
        }
      }
    }
    // Count received marketplace offer
    const count = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: query
        },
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
                  "from": "profile",
                  "localField": "profile",
                  "foreignField": "_id",
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          },
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
        {
          "$match": {
            'marketplaceitem.withinOrganization': ObjectId(data.openApiUserId.toString())
          }
        },
        {
          ...search
        },
        {
          $group: {
            _id: {
              buyer: "$buyer",
              itemId: '$marketplaceitem._id'
            },
            lastDoc: { $last: "$$ROOT" }
          }
        },
        {
          $count: "total"
        }
      ]
    )
    // Get received marketplace offer list
    const result = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: query
        },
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
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          },
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
        {
          "$match": {
            'marketplaceitem.withinOrganization': ObjectId(data.openApiUserId.toString())
          }
        },
        {
          ...search
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "from",
            "foreignField": "_id",
            "as": "from"
          }
        },
        { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "to",
            "foreignField": "_id",
            "as": "to"
          }
        },
        { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplacesells",
            "localField": "sell",
            "foreignField": "_id",
            "as": "marketplacesell"
          }
        },
        { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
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
          $group: {
            _id: {
              buyer: "$buyer",
              itemId: '$marketplaceitem._id'
            },
            lastDoc: { $last: "$$ROOT" }
          }
        },
        {
          $replaceRoot: { newRoot: '$lastDoc' }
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
          $project:
          {
            _id: 1,
            priceOffer: 1,
            currencyDefault: {
              _id: "$currencyDefault._id",
              currencyName: "$currencyDefault.currencyName",
              image: "$currencyDefault.image",
              symbol: "$currencyDefault.symbol",
              addressCoin: "$currencyDefault.addressCoin"
            },
            from: {
              _id: "$from._id",
              name: "$from.name",
              address: "$from.address",
            },
            to: {
              _id: "$to._id",
              name: "$to.name",
              address: "$to.address",
            },
            buyer: 1,
            seller: 1,
            priceCounter: 1,
            status: {
              $cond: {
                if: { $in: ["$status", [OFFER_STATUS[1], OFFER_STATUS[3]]] },
                then: {
                  $concat: ["$role", " ", "$status"]
                },
                else: "$status"
              }
            },
            sell: {
              _id: { $ifNull: ["$marketplacesell._id", null] },
              scSellId: { $ifNull: ["$marketplacesell.scSellId", null] },
              priceCurrency: { $ifNull: ["$marketplacesell.priceCurrency", null] }
            },
            isScOffer: 1,
            isCompleted: 1,
            isOffer: 1,
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
            item: {
              id: { $ifNull: ["$marketplaceitem._id", null] },
              name: { $ifNull: ["$marketplaceitem.name", null] },
              image: { $ifNull: ["$marketplaceitem.urlImage", null] },
              tokenId: { $ifNull: ["$marketplaceitem.tokenId", null] },
              nameOwner: { $ifNull: ["$marketplaceitem.profile.name", null] },
            }
          },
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

const listMarketPlaceOfferSend = async (data: IListMarketPlaceOfferSend) => {
  try {
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    //Find user from address
    const foundUser = await ProfileModel.findOne({
      address: data.address
    }).select({ _id: 1 }).lean()

    if (!foundUser) {
      throw `Address is not found.`
    }

    // Filter buyer id
    let query: any = {}
    query.buyer = foundUser._id
    let search: any = { $match: {} }
    // Filter item or bundle name
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          'marketplaceitem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
        }
      }
    }
    // Count sended marketplace offer
    const count = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: query
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "from",
            "foreignField": "_id",
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
                  "from": "profile",
                  "localField": "profile",
                  "foreignField": "_id",
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          },
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "buyer",
            "foreignField": "_id",
            "as": "buyer"
          }
        },
        { "$unwind": { "path": "$buyer", "preserveNullAndEmptyArrays": true } },
        {
          "$match": {
            'buyer.withinOrganization': ObjectId(data.openApiUserId.toString())
          }
        },
        {
          ...search
        },
        {
          $group: {
            _id: '$marketplaceitem._id',
            lastDoc: { $last: '$$ROOT' }
          }
        },
        {
          $count: "total"
        }
      ]
    )
    // Get sended marketplace offer list
    const result = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: query
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "from",
            "foreignField": "_id",
            "as": "from"
          }
        },
        { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "to",
            "foreignField": "_id",
            "as": "to"
          }
        },
        { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplacesells",
            "localField": "sell",
            "foreignField": "_id",
            "as": "marketplacesell"
          }
        },
        { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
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
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          },
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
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
            "from": "profiles",
            "localField": "buyer",
            "foreignField": "_id",
            "as": "buyer"
          }
        },
        { "$unwind": { "path": "$buyer", "preserveNullAndEmptyArrays": true } },
        {
          "$match": {
            'buyer.withinOrganization': ObjectId(data.openApiUserId.toString())
          }
        },
        {
          ...search
        },
        {
          $group: {
            _id: '$marketplaceitem._id',
            lastDoc: { $last: '$$ROOT' }
          }
        },
        {
          $replaceRoot: { newRoot: '$lastDoc' }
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
          $project:
          {
            _id: 1,
            priceOffer: 1,
            currencyDefault: {
              _id: "$currencyDefault._id",
              currencyName: "$currencyDefault.currencyName",
              image: "$currencyDefault.image",
              symbol: "$currencyDefault.symbol",
              addressCoin: "$currencyDefault.addressCoin"
            },
            from: {
              _id: "$from._id",
              name: "$from.name",
              address: "$from.address",
            },
            to: {
              _id: "$to._id",
              name: "$to.name",
              address: "$to.address",

            },
            buyer: 1,
            seller: 1,
            priceCounter: 1,
            status: {
              $cond: {
                if: { $in: ["$status", [OFFER_STATUS[1], OFFER_STATUS[3]]] },
                then: {
                  $concat: ["$role", " ", "$status"]
                },
                else: "$status"
              }
            },
            sell: {
              _id: { $ifNull: ["$marketplacesell._id", null] },
              scSellId: { $ifNull: ["$marketplacesell.scSellId", null] },
              priceCurrency: { $ifNull: ["$marketplacesell.priceCurrency", null] }
            },
            isScOffer: 1,
            isCompleted: 1,
            isOffer: 1,
            createdAt: { $toLong: "$updatedAt" },
            updatedAt: { $toLong: "$updatedAt" },
            tokenId: "$marketplaceitem.tokenId",
            isBundle: { $cond: [{ $eq: ['$bundle', null] }, false, true] },
            item: {
              id: { $ifNull: ["$marketplaceitem._id", null] },
              name: { $ifNull: ["$marketplaceitem.name", null] },
              image: { $ifNull: ["$marketplaceitem.urlImage", null] },
              tokenId: { $ifNull: ["$marketplaceitem.tokenId", null] },
              nameOwner: { $ifNull: ["$marketplaceitem.profile.name", null] },
            },
          },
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

const listMarketPlaceOfferCompleted = async (data: IListMarketPlaceOfferCompleted) => {
  try {
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":1}') : { createdAt: 1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    //Find user from address
    const foundUser = await ProfileModel.findOne({
      address: data.address
    }).select({ _id: 1 }).lean()

    if (!foundUser) {
      throw `Address is not found.`
    }

    // Filter buyer or seller id
    let query: any = {
      $or: [
        { buyer: foundUser._id },
        { seller: foundUser._id }
      ],
      isCompleted: true
    };
    // Filter item or bundle name
    let search: any = { $match: {} }
    if (
      data &&
      data.search
    ) {
      search = {
        $match: {
          'marketplaceitem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
        }
      }
    }
    // Count completed marketplace offer
    const count = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: query
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "from",
            "foreignField": "_id",
            "as": "profile"
          }
        },
        { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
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
                  "from": "profile",
                  "localField": "profile",
                  "foreignField": "_id",
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          },
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "buyer",
            "foreignField": "_id",
            "as": "buyer"
          }
        },
        { "$unwind": { "path": "$buyer", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "seller",
            "foreignField": "_id",
            "as": "seller"
          }
        },
        { "$unwind": { "path": "$seller", "preserveNullAndEmptyArrays": true } },
        {
          "$match": {
            $or: [
              { 'buyer.withinOrganization': ObjectId(data.openApiUserId.toString()) },
              { 'seller.withinOrganization': ObjectId(data.openApiUserId.toString()) }
            ],
          },
        },
        {
          ...search
        },
        {
          $group: {
            _id: '$marketplaceitem._id',
            lastDoc: { $last: '$$ROOT' }
          }
        },
        {
          $count: "total"
        }
      ]
    )
    // Get marketplace offer completed list
    const result = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: query
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "from",
            "foreignField": "_id",
            "as": "from"
          }
        },
        { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "to",
            "foreignField": "_id",
            "as": "to"
          }
        },
        { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "marketplacesells",
            "localField": "sell",
            "foreignField": "_id",
            "as": "marketplacesell"
          }
        },
        { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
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
                  "as": "profile"
                },
              },
              { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            ],
            "as": "marketplaceitem"
          },
        },
        { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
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
            "from": "profiles",
            "localField": "buyer",
            "foreignField": "_id",
            "as": "buyer"
          }
        },
        { "$unwind": { "path": "$buyer", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "seller",
            "foreignField": "_id",
            "as": "seller"
          }
        },
        { "$unwind": { "path": "$seller", "preserveNullAndEmptyArrays": true } },
        {
          "$match": {
            $or: [
              { 'buyer.withinOrganization': ObjectId(data.openApiUserId.toString()) },
              { 'seller.withinOrganization': ObjectId(data.openApiUserId.toString()) }
            ],
          },
        },
        {
          ...search
        },
        {
          $group: {
            _id: '$marketplaceitem._id',
            lastDoc: { $last: '$$ROOT' }
          }
        },
        {
          $replaceRoot: { newRoot: '$lastDoc' }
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
          $project:
          {
            _id: 1,
            priceOffer: 1,
            currencyDefault: {
              _id: "$currencyDefault._id",
              currencyName: "$currencyDefault.currencyName",
              image: "$currencyDefault.image",
              symbol: "$currencyDefault.symbol",
              addressCoin: "$currencyDefault.addressCoin"
            },
            from: {
              _id: "$from._id",
              name: "$from.name",
              address: "$from.address"
            },
            to: {
              _id: "$to._id",
              name: "$to.name",
              address: "$to.address"
            },
            buyer: 1,
            seller: 1,
            priceCounter: 1,
            status: {
              $cond: {
                if: { $in: ["$status", [OFFER_STATUS[1], OFFER_STATUS[3]]] },
                then: {
                  $concat: ["$role", " ", "$status"]
                },
                else: "$status"
              }
            },
            sell: {
              _id: { $ifNull: ["$marketplacesell._id", null] },
              scSellId: { $ifNull: ["$marketplacesell.scSellId", null] },
              priceCurrency: { $ifNull: ["$marketplacesell.priceCurrency", null] },
            },
            isScOffer: 1,
            isCompleted: 1,
            isOffer: 1,
            createdAt: { $toLong: "$updatedAt" },
            updatedAt: { $toLong: "$updatedAt" },
            tokenId: "$marketplaceitem.tokenId",
            isBundle: { $cond: [{ $eq: ['$bundle', null] }, false, true] },
            item: {
              id: { $ifNull: ["$marketplaceitem._id", null] },
              name: { $ifNull: ["$marketplaceitem.name", null] },
              image: { $ifNull: ["$marketplaceitem.urlImage", null] },
              tokenId: { $ifNull: ["$marketplaceitem.tokenId", null] },
              nameOwner: { $ifNull: ["$marketplaceitem.profile.name", null] },
            }
          },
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

const listItemHistory = async (data: IListItemHistory) => {
  try {
    // Extract input parameters or use default values if not provided
    const page = data.page ? data.page : 1;
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 100
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Validate Chain
    const foundChain = await ChainModel.findOne({ name: { $regex: new RegExp(`^${data.chainName}$`), $options: 'i' } }).select({ _id: 1 }).lean()

    if (!foundChain) {
      throw `The system does not support this chain yet.`
    }
    // Create a query object based on contractAddress and tokenId
    let query = {
      contractAddress: data.contractAddress,
      tokenId: data.tokenId,
      chain: foundChain._id
    }

    // Count the number of matching documents in the MarketplaceHistoryTransfer collection
    const count: number = await MarketplaceHistoryTransferModel.countDocuments(query)

    // Aggregate data from MarketplaceHistoryTransfer collections
    const result = await MarketplaceHistoryTransferModel.aggregate([
      {
        $match: query
      },
      {
        // Lookup 'owner' information from the 'profiles' collection
        "$lookup":
        {
          "from": "profiles",
          "localField": "owner",
          "foreignField": "_id",
          "pipeline": [{
            $project: {
              name: 1,
              _id: 0,
              address: 1
            }
          }],
          "as": "owner"
        }
      },
      { "$unwind": { "path": "$owner", "preserveNullAndEmptyArrays": true } },
      {
        // Lookup 'buyer' information from the 'profiles' collection
        "$lookup":
        {
          "from": "profiles",
          "localField": "buyer",
          "foreignField": "_id",
          "pipeline": [{
            $project: {
              _id: 0,
              name: 1,
              address: 1
            }
          }],
          "as": "buyer"
        }
      },
      { "$unwind": { "path": "$buyer", "preserveNullAndEmptyArrays": true } },
      {
        // Lookup 'currency' information from the 'stablecoins' collection
        "$lookup":
        {
          "from": "stablecoins",
          "localField": "additionalData.currency",
          "foreignField": "_id",
          "as": "currency"
        }
      },
      { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
      {
        // Project specific fields and convert createdAt to Unix timestamp
        $project: {
          _id: 0,
          owner: {
            $ifNull: ["$owner", null]
          },
          buyer: {
            $ifNull: ["$buyer", null]
          },
          addressOwner: "$addressOwner",
          addressBuyer: "$addressBuyer",
          price: {
            $ifNull: ["$additionalData.price", null]
          },
          currency: {
            $ifNull: ["$currency.symbol", null]
          },
          createdAt: {
            $toLong: '$createdAt'
          }
        }
      },
      {
        // Sort the results based on createdAt in descending order
        $sort: sort
      },
      {
        // Skip a certain number of documents based on pagination
        $skip: skip
      },
      {
        // Limit the number of documents returned based on the page size
        $limit: limit
      },
    ])

    // Return the result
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

const listMarketPlaceHistoryBuy = async (data: IListMarketPlaceHistoryBuy) => {
  try {
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    //Find user from address
    const foundUser = await ProfileModel.findOne({
      address: data.address
    }).select({ _id: 1 }).lean()

    if (!foundUser) {
      throw `Address is not found.`
    }

    // Check if status is invalid ["Pending", "Error", "Success"]
    if (data.status && !IS_SC_STATUS.includes(data.status)) {
      throw `status is invalid`
    }
    // Define query (scStatus)
    let query: any = {}
    query.buyer = foundUser._id
    if (data.status) {
      query.scStatus = data.status
    }
    // Get count of MarketplaceHistoryBuy data
    const count: number = await MarketplaceHistoryBuyModel.countDocuments(query)
    // Get list of MarketplaceHistoryBuy data
    const result = await MarketplaceHistoryBuyModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "marketplaceitems",
          "localField": "item",
          "foreignField": "_id",
          "as": "marketplaceitem"
        }
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "seller",
          "foreignField": "_id",
          "as": "seller"
        }
      },
      { "$unwind": { "path": "$seller", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "buyer",
          "foreignField": "_id",
          "as": "buyer"
        }
      },
      { "$unwind": { "path": "$buyer", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "marketplacesells",
          "localField": "sell",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup": {
                "from": "stablecoins",
                "localField": "currencyDefault",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "sell"
        }
      },
      { "$unwind": { "path": "$sell", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "marketplacebuys",
          "localField": "buy",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup": {
                "from": "marketplaceoffers",
                "localField": "offer",
                "foreignField": "_id",
                "pipeline": [
                  {
                    "$lookup": {
                      "from": "stablecoins",
                      "localField": "currencyDefault",
                      "foreignField": "_id",
                      "as": "currency"
                    }
                  },
                  { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
                ],
                "as": "offer"
              }
            },
            { "$unwind": { "path": "$offer", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "buy"
        }
      },
      { "$unwind": { "path": "$buy", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          scText: { $ifNull: ["$scText", null] },
          scStatus: { $ifNull: ["$scStatus", null] },
          item: {
            $cond: [
              { $eq: ['$bundle', null] },
              {
                name: { $arrayElemAt: ["$marketplaceitem.name", 0] },
                image: { $arrayElemAt: ["$marketplaceitem.urlImage", 0] }
              },
              null
            ]
          },
          seller: {
            name: { $ifNull: ["$seller.name", null] },
            address: { $ifNull: ["$seller.address", null] }
          },
          buyer: {
            name: { $ifNull: ["$buyer.name", null] },
            address: { $ifNull: ["$buyer.address", null] }
          },
          sell: {
            priceCurrency: { $ifNull: ["$sell.priceCurrency", null] },
            currencyDefault: { $ifNull: ["$sell.currency.symbol", null] }
          },
          offer: {
            priceOffer: { $ifNull: ["$buy.offer.priceOffer", null] },
            currency: { $ifNull: ["$buy.offer.currency.symbol", null] }
          },
          event: {
            name: { $ifNull: ["$event.eventName", null] },
          },
          createdAt: { $ifNull: [{ $toLong: '$createdAt' }, null] },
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
    ])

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
const detailCollection = async (data: IDetailCollection) => {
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
          $project: {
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

const listOwnerCollection = async (data: IListOwnerCollection) => {
  try {
    // find user by address corresponding openApiUser
    const foundUser = await ProfileModel.findOne({
      address: data.address,
      withinOrganization: data.openApiUserId
    }).select({ address: 1 }).lean()

    if (!foundUser) {
      throw `User with corresponding your organization is not found.`
    }

    //Initial pagination
    const page = data.page ? data.page : 1;
    const sort = { createdAt: -1 }
    const limit = data.limit ? data.limit : 1
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    //Count total Collection
    const count: number = await MarketplaceCollectionModel.countDocuments({ owner: foundUser.address })

    //Find Collection by address with pagination
    const result = await MarketplaceCollectionModel.find({ owner: foundUser.address })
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
        contractAddress: { $getField: "address" },
      })
      .sort(sort)
      .skip(skip)
      .limit(limit)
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

const detailMarketPlaceOffer = async (data: IDetailMarketPlaceOffer) => {
  try {
    const result: any = {}
    let query: any = {}
    query.item = ObjectId(data.itemId)
    // Filter buyer id
    const profileData = await ProfileModel.findOne({ address: data.buyerAddress }).select({
      _id: 1,
    }).lean()
    if (!profileData) {
      throw `Profile is not found!. Please try again.`
    }
    query.buyer = ObjectId(profileData._id)

    // Get marketplace item 
    const resultItem = await MarketplaceItemModel.findOne({ _id: ObjectId(data.itemId) }).select({
      _id: 1,
      name: 1,
      urlImage: 1,
      description: 1
    }).lean()
    // Set marketplace item
    result.item = {
      _id: resultItem ? resultItem._id : null,
      name: resultItem ? resultItem.name : null,
      urlImage: resultItem ? [resultItem.urlImage] : null,
      description: resultItem ? resultItem.description : null
    }
    // Get marketplace offer 
    const resultOffer = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: query
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "from",
            "foreignField": "_id",
            "as": "from"
          }
        },
        { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "to",
            "foreignField": "_id",
            "as": "to"
          }
        },
        { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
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
            "from": "marketplacesells",
            "localField": "sell",
            "foreignField": "_id",
            "as": "sell"
          }
        },
        { "$unwind": { "path": "$sell", "preserveNullAndEmptyArrays": true } },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "buyer",
            "foreignField": "_id",
            "as": "buyer"
          }
        },
        { "$unwind": { "path": "$buyer", "preserveNullAndEmptyArrays": true } },
        {
          "$match": {
            'buyer.withinOrganization': ObjectId(data.openApiUserId.toString())
          }
        },
        {
          $sort: { createdAt: -1 }
        },
        {
          $project:
          {
            _id: 1,
            priceOffer: 1,
            currencyDefault: {
              _id: "$currencyDefault._id",
              addressCoin: "$currencyDefault.addressCoin",
              symbol: "$currencyDefault.symbol",
              image: "$currencyDefault.image",
            },
            from: {
              _id: "$from._id",
              name: "$from.name",
              image: "$from.image",
              address: "$from.address"
            },
            to: {
              _id: "$to._id",
              name: "$to.name",
              image: "$to.image",
              address: "$to.address"
            },
            priceCounter: 1,
            status: {
              $cond: {
                if: { $in: ["$status", [OFFER_STATUS[1], OFFER_STATUS[3]]] },
                then: {
                  $concat: ["$role", " ", "$status"]
                },
                else: "$status"
              }
            },
            sell: {
              _id: "$sell._id",
              scSellId: "$sell.scSellId",
            },
            isScOffer: 1,
            isCompleted: 1,
            createdAt: { $toLong: "$updatedAt" },
            updatedAt: { $toLong: "$updatedAt" },
          },
        },
      ]
    )
    result.offer = resultOffer

    if (resultOffer.length == 0) {
      throw `Item is not found!. Please try again.`
    }
    // Set lastStatus in to response
    result.lastStatus = resultOffer[0].status

    return {
      data: result,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listMarketPlaceSellHistory = async (data: IListMarketPlaceSellHistory) => {
  try {
    // Initialize page, sort, limit, and skip based on input data
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 };
    const limit = data.limit ? data.limit : 10;
    const skip = page <= 1 ? 0 : ((page - 1) * limit);

    //Find user from address
    const foundUser = await ProfileModel.findOne({
      address: data.address
    }).select({ _id: 1 }).lean()

    if (!foundUser) {
      throw `Address is not found.`
    }
    // Check if status is invalid ["Pending", "Error", "Success"]
    if (data.status && !IS_SC_STATUS.includes(data.status)) {
      throw `status is invalid`
    }

    // Create a query object to filter marketplace sell history records
    let query: any = {};
    query.seller = foundUser._id;
    if (data.status || data.status === IS_SC_STATUS[1] || data.status === IS_SC_STATUS[2]) {
      query.scStatus = data.status;
    }

    // Count the total number of matching records
    const count: number = await MarketplaceHistorySellModel.countDocuments(query);

    // Use aggregation pipeline to join data from multiple collections
    const result = await MarketplaceHistorySellModel.aggregate([
      {
        $match: query
      },
      // Join with "profiles" collection
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "seller",
          "foreignField": "_id",
          "as": "seller"
        }
      },
      { "$unwind": { "path": "$seller", "preserveNullAndEmptyArrays": true } },
      // Join with "marketplaceitems" collection
      {
        "$lookup":
        {
          "from": "marketplaceitems",
          "localField": "item",
          "foreignField": "_id",
          "as": "marketplaceitem"
        }
      },
      // Join with "marketplacesells" collection and "stablecoins" collection
      {
        "$lookup":
        {
          "from": "marketplacesells",
          "localField": "sell",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currencyDefault",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplacesell"
        }
      },
      { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
      // Join with "events" collection
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
      // Project the desired fields
      {
        $project: {
          _id: 0,
          scText: "$scText",
          scStatus: "$scStatus",
          seller: {
            name: "$seller.name",
            address: "$seller.address"
          },
          item: {
            $cond: [
              { $eq: ['$bundle', null] },
              {
                name: { $arrayElemAt: ["$marketplaceitem.name", 0] },
                image: { $arrayElemAt: ["$marketplaceitem.urlImage", 0] }
              },
              null
            ]
          },
          sell: {
            priceCurrency: {
              $ifNull: ["$marketplacesell.priceCurrency", null]
            },
            currencyDefault: {
              $ifNull: ["$marketplacesell.currency.symbol", null]
            }
          },
          event: {
            name: {
              $ifNull: ["$event.eventName", null]
            },
          },
          createdAt: {
            $toLong: '$createdAt'
          }
        }
      },
      // Sort, skip, and limit the results
      {
        $sort: sort
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
    ]);

    // Return the result
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    // Handle errors gracefully
    throw error.message ? error.message : error;
  }
}

const listMarketPlaceOfferHistory = async (data: IListMarketPlaceOfferHistory) => {
  try {
    const page = data.page ? data.page : 0;
    const sort = { createdAt: -1 };
    const limit = data.limit ? data.limit : 10;
    const skip = page <= 1 ? 0 : ((page - 1) * limit);

    //Find user from address
    const foundUser = await ProfileModel.findOne({
      address: data.address
    }).select({ _id: 1 }).lean()

    if (!foundUser) {
      throw `Address is not found.`
    }

    let query: any = {};
    query.from = foundUser._id;
    if (data.status || data.status === IS_SC_STATUS[1] || data.status === IS_SC_STATUS[2]) {
      query.scStatus = data.status;
    }
    if (data.eventName) {
      const eventData = await EventModel.findOne({ eventName: data.eventName }).lean()
      if (!eventData) {
        `eventName is not found`
      }
      query.event = eventData._id
    }

    // Count the total number of matching records
    const count: number = await MarketplaceHistoryOfferModel.countDocuments(query);

    // Use aggregation pipeline to join data from multiple collections
    const result = await MarketplaceHistoryOfferModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "from",
          "foreignField": "_id",
          "as": "from"
        }
      },
      { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "to",
          "foreignField": "_id",
          "as": "to"
        }
      },
      { "$unwind": { "path": "$to", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "marketplaceitems",
          "localField": "item",
          "foreignField": "_id",
          "as": "marketplaceitem"
        }
      },
      {
        "$lookup":
        {
          "from": "marketplacesells",
          "localField": "sell",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currencyDefault",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplacesell"
        }
      },
      { "$unwind": { "path": "$marketplacesell", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "marketplaceoffers",
          "localField": "offer",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currencyDefault",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplaceoffer"
        }
      },
      { "$unwind": { "path": "$marketplaceoffer", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "events",
          "localField": "event",
          "foreignField": "_id",
          "as": "event"
        }
      },
      { "$unwind": { "path": "$event", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          scText: "$scText",
          scStatus: "$scStatus",
          item: {
            $cond: [
              { $eq: ['$bundle', null] },
              {
                name: { $arrayElemAt: ["$marketplaceitem.name", 0] },
                image: { $arrayElemAt: ["$marketplaceitem.urlImage", 0] }
              },
              null
            ]
          },
          from: {
            name: "$from.name",
            address: "$from.address"
          },
          to: {
            name: "$to.name",
            address: "$to.address"
          },
          sell: {
            priceCurrency: {
              $ifNull: ["$marketplacesell.priceCurrency", null]
            },
            currencyDefault: {
              $ifNull: ["$marketplacesell.currency.symbol", null]
            }
          },
          offer: {
            priceOffer: {
              $ifNull: ["$marketplaceoffer.priceOffer", null]
            },
            currencyDefault: {
              $ifNull: ["$marketplaceoffer.currency.symbol", null]
            },
            priceCounter: {
              $ifNull: ["$marketplaceoffer.priceCounter", null]
            }
          },
          event: {
            name: {
              $ifNull: ["$event.eventName", null]
            },
          },
          createdAt: {
            $toLong: '$createdAt'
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
    ]);

    // Return the result
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error;
  }
}

const listMarketplaceItemInventory = async (data: IListMarketplaceItemInventory) => {
  try {
    let query: any = {}
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Check if sorting is valid.
    if (data.sort && !WAITING_SORT.includes(data.sort)) {
      throw `Unable to sort from the selected list, please try again.`
    }
    const sort = data.sort == WAITING_SORT[0] ? { "createdAt": 1 } : { "createdAt": -1 }
    // Filter item name
    let searchName: any = { $match: {} }
    if (
      data &&
      data.search
    ) {
      searchName = {
        $match: {
          'name': { '$regex': await prepareQuery(data.search), '$options': 'i' }
        }
      }
    }
    // Filter chain name
    let searchChain: any = { $match: {} }
    if (
      data &&
      data.chain
    ) {
      searchChain = {
        $match: {
          'chain.name': { '$regex': await prepareQuery(data.chain), '$options': 'i' }
        }
      }
    }

    const profileData = await ProfileModel.findOne({ address: data.address, withinOrganization: data.openApiUserId }).select({ _id: 1 }).lean()
    if (!profileData) {
      throw `Permissions are invalid!. Please try again.`
    }

    // Filter active,isBuy
    query.active = true
    query.isBuy = false
    query.sellerId = profileData._id

    // Count marketplace item list.
    const count = await MarketplaceItemModel.aggregate(
      [
        {
          $match: query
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
        {
          $project:
          {
            name: "$name",
            chain: {
              name: "$chain.name"
            }
          }
        },
        {
          ...searchName
        },
        {
          ...searchChain
        },
        {
          $count: "total"
        }
      ]
    )

    // Get marketplace item list.
    const result = await MarketplaceItemModel.aggregate(
      [
        {
          $match: query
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
        {
          "$lookup":
          {
            "from": "tags",
            "localField": "tag",
            "foreignField": "_id",
            "as": "tag"
          },
        },
        {
          $project:
          {
            _id: "$_id",
            name: "$name",
            tokenId: "$tokenId",
            contractAddress: "$contractAddress",
            tokenStandard: "$tokenStandard",
            urlImage: "$urlImage",
            tag: "$tag.name",
            amount: "$amount",
            chain: {
              name: "$chain.name"
            },
            createdAt: { $toLong: "$createdAt" },
          }
        },
        {
          ...searchName
        },
        {
          ...searchChain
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

    // Return the result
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

const listMarketPlaceOfferDetail = async (data: IListMarketPlaceOfferDetail) => {
  try {

    const page: number = data && data.page ? data.page : 1
    const limit = data.limit ? data.limit : 1
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Count marketplace offer 
    const count = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: { item: ObjectId(data.item.toString()) }
        },
        {
          $group: {
            _id: "$buyer",
            lastItem: { $last: "$$ROOT" }
          }
        },
        { $replaceRoot: { newRoot: "$lastItem" } },
        {
          $count: "total"
        }
      ]
    )
    // Get marketplace offer 
    const result = await MarketplaceOfferModel.aggregate(
      [
        {
          $match: { item: ObjectId(data.item.toString()) }
        },
        {
          "$lookup":
          {
            "from": "profiles",
            "localField": "from",
            "foreignField": "_id",
            "as": "from"
          }
        },
        { "$unwind": { "path": "$from", "preserveNullAndEmptyArrays": true } },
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
          $group: {
            _id: "$buyer",
            lastItem: { $last: "$$ROOT" }
          }
        },
        { $replaceRoot: { newRoot: "$lastItem" } },
        {
          $sort: { createdAt: -1 }
        },
        {
          $project:
          {
            _id: "$_id",
            priceOffer: "$priceOffer",
            priceCounter: "$priceCounter",
            currencyDefault: {
              _id: "$currencyDefault._id",
              addressCoin: "$currencyDefault.addressCoin",
              symbol: "$currencyDefault.symbol",
              image: "$currencyDefault.image",
            },
            from: {
              _id: "$from._id",
              name: "$from.name",
              image: "$from.image",
              address: "$from.address"
            },
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
          },
        },
        {
          $skip: skip
        },
        {
          $limit: limit
        },
      ]
    )

    // Return the result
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

const listItemCollection = async (data: IListItemCollection) => {
  try {
    let query: any = {}
    const page: number = data && data.page ? data.page : 0
    const sort = data.sort ? await sortMarketplace(data.sort, true) : JSON.parse('{"sell.createdAt": -1}')
    const collation = (data.sort != SORT[0] && data.sort != SORT[1] && data.sort != SORT[2] && data.sort != SORT[6])
      ? JSON.parse('{"locale": "en_US", "numericOrdering": true}') : {}
    const limit = data.limit ? data.limit : 10;
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    // Check if sorting is valid.
    if (!await checkSorting(data.sort)) {
      throw `Unable to sort from the selected list, please try again.`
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
          'marketplaceitem.collection.slugName': { '$regex': await prepareQuery(data.slugName), '$options': 'i' }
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
          "$match": {
            'marketplaceitem.withinOrganization': ObjectId(data.openApiUserId.toString())
          }
        },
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
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", null]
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
    // Get marketplace item list in sell.
    const result = await MarketplaceSellModel.aggregate(
      [
        {
          $match: { isActive: isActive }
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
          "$match": {
            'marketplaceitem.withinOrganization': ObjectId(data.openApiUserId.toString())
          }
        },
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
              nameOwner: {
                $ifNull: ["$marketplaceitem.ownerItem.name", null]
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

const listMarketPlace = async (data: IListMarketPlace) => {
  try {
    // Initialize the query,search,page objects.
    let query: any = {}
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Validate and set sorting criteria.
    const sort = data.sort ? await sortMarketplace(data.sort, true) : ""
    const collation = (data.sort != SORT[0] && data.sort != SORT[1] && data.sort != SORT[2] && data.sort != SORT[6])
      ? JSON.parse('{"locale": "en_US", "numericOrdering": true}') : {}

    // Check if sorting and type values are valid.
    if (!await checkSorting(data.sort)) {
      throw `sort is invalid.`
    }

    // Apply filters based on sorting.
    if (data.sort && data.sort == SORT[0]) {
      query["sell.isBuy"] = false
    }
    if (data.sort && data.sort == SORT[1]) {
      query["sell.isBuy"] = true
    }
    if (data.sort && data.sort == SORT[2]) {
      query["sell.ending"] = { '$gte': new Date().getTime() }
    }
    // Apply filters based on currency default.
    if (
      data &&
      data.currencyDefault
    ) {
      query["sell.currencyDefault"] = { '$regex': await prepareQuery(data.currencyDefault), '$options': 'i' }
    }

    // Apply filters based on price range.
    const priceMin = data.priceMin ? data.priceMin : null
    const priceMax = data.priceMax ? data.priceMax : null
    if (priceMin) {
      query["sell.priceCurrency"] = { '$gte': Number(priceMin) };
    }
    if (priceMax) {
      query["sell.priceCurrency"] = { ...query["sell.priceCurrency"], '$lte': Number(priceMax) };
    }

    // Apply filters based on chain.
    let searchChain: any = { $match: {} }
    if (data.chain) {
      searchChain = {
        $match: {
          'marketplaceitem.chain.name': { '$regex': await prepareQuery(data.chain), '$options': 'i' }
        }
      }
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

    // Filter item tag
    let searchTag: any = { $match: {} }
    if (
      data &&
      data.tag
    ) {
      search = {
        $match: {
          'item.tag': { '$regex': await prepareQuery(data.tag), '$options': 'i' }
        }
      }
    }

    // Apply additional filters.
    query["sell.scSell"] = IS_SC_STATUS[2]
    query["sell.scCancel"] = { "$ne": IS_SC_STATUS[2] }
    query["sell.isActive"] = true
    query["$or"] = [
      { "sell.ending": null },
      { "sell.ending": 0 },
      { "sell.ending": { "$gt": new Date().getTime() } }
    ]
    // Get the total count.
    let count = await MarketplaceSellModel.aggregate([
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
                "as": "sellerId"
              },
            },
            { "$unwind": { "path": "$sellerId", "preserveNullAndEmptyArrays": true } },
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
                "pipeline": [{ "$group": { "_id": null, arrayTag: { $push: "$name" } } }, {
                  $project: {
                    arrayTag: 1
                  }
                }],
                "as": "tag"
              },
            },
            { "$unwind": { "path": "$tag", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplaceitem"
        },
      },
      { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
      {
        "$match": {
          'marketplaceitem.withinOrganization': ObjectId(data.openApiUserId.toString())
        }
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
        ...searchChain
      },
      {
        $project:
        {
          _id: 0,
          sell: {
            _id: "$_id",
            currencyDefault: { $ifNull: ["$currencyDefault.symbol", null] },
            currencyStablecoin: { $ifNull: ["$currencyStablecoin.symbol", null] },
            priceCurrency: { $toDouble: "$priceCurrency" },
            iconCurrency: { $ifNull: ["$currencyDefault.image", null] },
            iconStablecoin: { $ifNull: ["$currencyStablecoin.image", null] },
            isBuy: { $ifNull: ["$isBuy", null] },
            chain: { $ifNull: ["$chain", null] },
            scSell: { $ifNull: ["$scSell", null] },
            scCancel: { $ifNull: ["$scCancel", null] },
            isActive: { $ifNull: ["$isActive", null] },
            updatedAt: { $ifNull: [{ $toLong: "$updatedAt" }, null] },
            ending: { $ifNull: [{ $toLong: "$ending" }, null] },
          },
          item: {
            _id: { $ifNull: ["$marketplaceitem._id", null] },
            name: { $ifNull: ["$marketplaceitem.name", null] },
            description: { $ifNull: ["$marketplaceitem.description", null] },
            image: { $ifNull: ["$marketplaceitem.urlImage", null] },
            tokenId: { $ifNull: ["$marketplaceitem.tokenId", null] },
            nameOwner: { $ifNull: ["$marketplaceitem.sellerId.name", null] },
            tag: { $ifNull: ["$marketplaceitem.tag.arrayTag", []] },
            createdAt: { $ifNull: [{ $toLong: '$marketplaceitem.createdAt' }, null] },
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
        $count: "total"
      }
    ]
    ).collation(collation)

    // Get the result from sell model.
    let result = await MarketplaceSellModel.aggregate([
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
                "as": "sellerId"
              },
            },
            { "$unwind": { "path": "$sellerId", "preserveNullAndEmptyArrays": true } },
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
                "pipeline": [{ "$group": { "_id": null, arrayTag: { $push: "$name" } } }, {
                  $project: {
                    arrayTag: 1
                  }
                }],
                "as": "tag"
              },
            },
            { "$unwind": { "path": "$tag", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplaceitem"
        },
      },
      { "$unwind": { "path": "$marketplaceitem", "preserveNullAndEmptyArrays": true } },
      {
        "$match": {
          'marketplaceitem.withinOrganization': ObjectId(data.openApiUserId.toString())
        }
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
        ...searchChain
      },
      {
        $project:
        {
          _id: 0,
          sell: {
            _id: "$_id",
            currencyDefault: { $ifNull: ["$currencyDefault.symbol", null] },
            currencyStablecoin: { $ifNull: ["$currencyStablecoin.symbol", null] },
            priceCurrency: { $toDouble: "$priceCurrency" },
            iconCurrency: { $ifNull: ["$currencyDefault.image", null] },
            iconStablecoin: { $ifNull: ["$currencyStablecoin.image", null] },
            stablecoinPrice: null,
            isBuy: { $ifNull: ["$isBuy", null] },
            scSell: { $ifNull: ["$scSell", null] },
            scCancel: { $ifNull: ["$scCancel", null] },
            isActive: { $ifNull: ["$isActive", null] },
            updatedAt: { $ifNull: [{ $toLong: "$updatedAt" }, null] },
            ending: { $ifNull: [{ $toLong: "$ending" }, null] },
            createdAt: { $ifNull: [{ $toLong: "$createdAt" }, null] }
          },
          item: {
            _id: { $ifNull: ["$marketplaceitem._id", null] },
            name: { $ifNull: ["$marketplaceitem.name", null] },
            description: { $ifNull: ["$marketplaceitem.description", null] },
            image: { $ifNull: ["$marketplaceitem.urlImage", null] },
            tokenId: { $ifNull: ["$marketplaceitem.tokenId", null] },
            nameOwner: { $ifNull: ["$marketplaceitem.sellerId.name", null] },
            tag: { $ifNull: ["$marketplaceitem.tag.arrayTag", []] },
            createdAt: { $ifNull: [{ $toLong: '$marketplaceitem.createdAt' }, null] },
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
        ...searchTag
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

    // Calculate priceStablecoin for each sell items.
    if (result.length > 0) {
      // calculate priceStablecoin
      for (let index = 0; index < result.length; index++) {
        if (result[index].sell.currencyDefault != 'USDT' && result[index].sell.currencyDefault != null) {
          const getPrice = await getPriceRedis(result[index].sell.currencyDefault, 'USDT', 'kucoin')
          const calPriceStablecoin = (Number(getPrice.symbol.last) * Number(result[index].sell.priceCurrency)).toFixed(2)
          getPrice ? result[index].sell.priceStablecoin = calPriceStablecoin.toString() : null
        }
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

export {
  createItemSeller,
  listItemSellerActive,
  detailMarketPlaceSell,
  updateSellerItem,
  cancelSellerItem,
  createMarketPlaceBuy,
  createCounterSeller,
  acceptMarketPlaceOffer,
  createCounterBuyer,
  acceptBuyerOffer,
  updateMarketPlaceOffer,
  listMarketPlaceOfferReceived,
  createMarketPlaceOffer,
  listItemHistory,
  listMarketPlaceOfferSend,
  listMarketPlaceOfferCompleted,
  listMarketPlaceHistoryBuy,
  detailCollection,
  listOwnerCollection,
  detailMarketPlaceOffer,
  listMarketPlaceSellHistory,
  listMarketPlaceOfferHistory,
  listMarketplaceItemInventory,
  listMarketPlaceOfferDetail,
  listItemCollection,
  listMarketPlace
}
