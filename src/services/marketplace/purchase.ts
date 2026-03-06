import MarketplacePurchaseOrderModel from "../../models/marketplacePurchaseOrder"
import MarketplacePurchaseItemModel from "../../models/marketplacePurchaseItem"
import MarketplacePurchaseModel from "../../models/marketplacePurchase"
import ChainModel from "../../models/chain"
import StableCoinModel from "../../models/stableCoin"
import ServiceChargeModel from "../../models/serviceCharge"
import {
  IListMarketplacePurchaseOrder,
  ICreateMarketplacePurchase,
  IListPopularMarketplacePurchaseItem,
  IListMarketplacePurchaseRecently,
  IListMyOrderMarketplacePurchaseItem,
  IListMarketplacePurchaseComplete,
  IDetailOwnerMarketplacePurchaseItem,
  IDetailCompleteMarketplacePurchase,
} from "../../types/marketplacePurchase"
import {
  EVENT_NAME,
  PURCHASE_SC_STATUS,
  TOKEN_STANDARD
} from "../../consts/marketplace"
import { getEventId } from "../../helpers/marketplace"
import { prepareQuery } from "../../helpers/query"
import {
  checkTokenStandard,
} from "../../utils/marketplace/marketplacePurchase"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listMarketplacePurchaseOrder = async (data: IListMarketplacePurchaseOrder) => {
  try {
    let search: any = { $match: {} }
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    if (
      data &&
      data.search
    ) {
      search = {
        $match: { 'purchaseItem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' } }
      }
    }

    const count: number = await MarketplacePurchaseItemModel.countDocuments({})

    const result = await MarketplacePurchaseItemModel.aggregate([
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
          "from": "marketplacepurchaseorders",
          "localField": "_id",
          "foreignField": "purchaseItem",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currency",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
            {
              "$lookup":
              {
                "from": "profiles",
                "localField": "profile",
                "foreignField": "_id",
                "as": "profile"
              }
            },
            { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplacePurchaseOrder"
        }
      },
      {
        $project:
        {
          _id: 0,
          purchaseItem: {
            _id: "$_id",
            name: "$name",
            image: "$image",
            chain: {
              _id: "$chain._id",
              icon: { $ifNull: ["$chain.image", null] },
              name: { $ifNull: ["$chain.name", null] }
            },
            createdAt: { $toLong: "$createdAt" }
          },
          purchaseOrder: {
            '$map': {
              'input': '$marketplacePurchaseOrder',
              'as': 'marketplacePurchaseOrder',
              'in': {
                '_id': '$$marketplacePurchaseOrder._id',
                'price': '$$marketplacePurchaseOrder.price',
                'amount': '$$marketplacePurchaseOrder.amount',
                'currency': {
                  _id: { $ifNull: ["$$marketplacePurchaseOrder.currency._id", null] },
                  icon: { $ifNull: ["$$marketplacePurchaseOrder.currency.symbol", null] },
                  name: { $ifNull: ["$$marketplacePurchaseOrder.currency.currencyName", null] },
                },
                'profile': {
                  _id: { $ifNull: ["$$marketplacePurchaseOrder.profile._id", null] },
                  image: { $ifNull: ["$$marketplacePurchaseOrder.profile.image", null] },
                  name: { $ifNull: ["$$marketplacePurchaseOrder.profile.name", null] },
                },
              }
            }
          },
        }
      },
      {
        $sort: {
          "purchaseItem.createdAt": -1
        }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        ...search
      }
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

const createMarketplacePurchase = async (data: ICreateMarketplacePurchase) => {
  try {
    if (!await checkTokenStandard(data.tokenStandard)) {
      throw `tokenStandard is invalid.`
    }
    if (data.tokenStandard == TOKEN_STANDARD[0] && data.amount != 1) {
      throw `There can only be one of these standard token.`
    }
    if (Number(data.price) <= 0) {
      throw `Unable to set price to zero.`
    }
    const chainData = await ChainModel.findOne({ _id: data.chain }).select({ _id: 1 }).lean()
    if (!chainData) {
      throw `Unable to find this chain id.`
    }
    const currencyData = await StableCoinModel.findOne({ _id: data.currency }).select({ _id: 1 }).lean()
    if (!currencyData) {
      throw `Unable to find this currency id.`
    }

    const marketplacePurchaseItemData = await MarketplacePurchaseItemModel.findOne({
      tokenId: data.tokenId,
      tokenStandard: data.tokenStandard,
      address: data.address
    }).select({ _id: 1 }).lean()

    const marketplacePurchaseItemId = new ObjectId()
    const dateTime = new Date().getTime()
    const purchaseItemData = new MarketplacePurchaseItemModel({
      _id: marketplacePurchaseItemId,
      tokenId: data.tokenId,
      address: data.address,
      currency: data.currency,
      chain: data.chain,
      tokenStandard: data.tokenStandard,
      name: data.name,
      image: data.image,
      profile: data.userId,
      scStatus: PURCHASE_SC_STATUS[0],
      createdAt: dateTime,
      updatedAt: dateTime,
    })

    if (!marketplacePurchaseItemData) {
      await purchaseItemData.save()
    }

    const eventId = await getEventId(EVENT_NAME[6])
    const serviceChargeData = await ServiceChargeModel.findOne({ event: eventId }).select({ _id: 1, serviceCharge: 1 }).lean()

    const purchaseOrderData = new MarketplacePurchaseOrderModel({
      service: serviceChargeData._id,
      purchaseItem: marketplacePurchaseItemData ? marketplacePurchaseItemData._id : purchaseItemData._id,
      currency: data.currency,
      price: data.price,
      amount: data.amount,
      priceAmount: Number(data.price) + (Number(data.price) * serviceChargeData.serviceCharge / 100),
      profile: data.userId,
      scStatus: PURCHASE_SC_STATUS[0],
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await purchaseOrderData.save()

    return {
      data: {
        message: `The Purchase was created to the marketplace successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listPopularMarketplacePurchaseItem = async (data: IListPopularMarketplacePurchaseItem) => {
  try {
    let search: any = { $match: {} }
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    if (
      data &&
      data.search
    ) {
      search = {
        $match: { 'purchaseItem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' } }
      }
    }

    const count: number = await MarketplacePurchaseItemModel.countDocuments({})

    const result = await MarketplacePurchaseItemModel.aggregate([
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
          "from": "marketplacepurchaseorders",
          "localField": "_id",
          "foreignField": "purchaseItem",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currency",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
            {
              "$lookup":
              {
                "from": "profiles",
                "localField": "profile",
                "foreignField": "_id",
                "as": "profile"
              }
            },
            { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "marketplacePurchaseOrder"
        }
      },
      {
        $project:
        {
          _id: 0,
          purchaseItem: {
            _id: "$_id",
            name: "$name",
            image: "$image",
            chain: {
              _id: "$chain._id",
              icon: { $ifNull: ["$chain.image", null] },
              name: { $ifNull: ["$chain.name", null] }
            },
          },
          purchaseOrder: {
            '$map': {
              'input': '$marketplacePurchaseOrder',
              'as': 'marketplacePurchaseOrder',
              'in': {
                '_id': '$$marketplacePurchaseOrder._id',
                'price': '$$marketplacePurchaseOrder.price',
                'amount': '$$marketplacePurchaseOrder.amount',
                'currency': {
                  _id: { $ifNull: ["$$marketplacePurchaseOrder.currency._id", null] },
                  icon: { $ifNull: ["$$marketplacePurchaseOrder.currency.symbol", null] },
                  name: { $ifNull: ["$$marketplacePurchaseOrder.currency.currencyName", null] },
                },
                'profile': {
                  _id: { $ifNull: ["$$marketplacePurchaseOrder.profile._id", null] },
                  image: { $ifNull: ["$$marketplacePurchaseOrder.profile.image", null] },
                  name: { $ifNull: ["$$marketplacePurchaseOrder.profile.name", null] },
                },
              }
            }
          },
          purchaseOrderCount: { $size: { $ifNull: ["$marketplacePurchaseOrder", []] } }
        }
      },
      {
        $sort: {
          purchaseOrderCount: -1,
          "purchaseItem.createdAt": -1
        }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        ...search
      }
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

const listMarketplacePurchaseRecently = async (data: IListMarketplacePurchaseRecently) => {
  try {
    let search: any = { $match: {} }
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    if (
      data &&
      data.search
    ) {
      search = {
        $match: { 'purchaseitem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' } }
      }
    }

    const count = await MarketplacePurchaseModel.aggregate([
      {
        $lookup: {
          from: "marketplacepurchaseitems",
          localField: "purchaseItem",
          foreignField: "_id",
          as: "marketplacepurchaseitem"
        }
      },
      { $unwind: { path: "$marketplacepurchaseitem", preserveNullAndEmptyArrays: true } },
      {
        $group: {
          _id: "$purchaseItem",
          lastDoc: { $last: "$$ROOT" }
        }
      },
      { $replaceRoot: { newRoot: "$lastDoc" } },
      {
        $project: {
          purchaseitem: {
            name: "$marketplacepurchaseitem.name",
          }
        }
      },
      { ...search },
      {
        $count: "total"
      }
    ]);

    const result = await MarketplacePurchaseModel.aggregate([
      {
        $sort: { createdAt: -1 }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        $lookup: {
          from: "marketplacepurchaseitems",
          localField: "purchaseItem",
          foreignField: "_id",
          "pipeline": [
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
          as: "marketplacepurchaseitem"
        }
      },
      { $unwind: { path: "$marketplacepurchaseitem", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "profiles",
          localField: "seller",
          foreignField: "_id",
          as: "profile"
        }
      },
      { $unwind: { path: "$profile", preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          "purchase.sumPrice": { $multiply: [{ $toDouble: "$price" }, "$amount"] }
        }
      },
      {
        $group: {
          _id: "$purchaseItem",
          lastDoc: { $last: "$$ROOT" }
        }
      },
      { $replaceRoot: { newRoot: "$lastDoc" } },
      {
        $project: {
          _id: 0,
          purchaseitem: {
            _id: "$marketplacepurchaseitem._id",
            name: "$marketplacepurchaseitem.name",
            image: "$marketplacepurchaseitem.image",
            chain: {
              _id: "$marketplacepurchaseitem.chain._id",
              name: "$marketplacepurchaseitem.chain.name",
              icon: "$marketplacepurchaseitem.chain.image"
            }
          },
          purchase: {
            _id: "$_id",
            amount: "$amount",
            price: "$price",
            sumPrice: { $toString: "$purchase.sumPrice" },
            createdAt: { $toLong: "$createdAt" },
            name: "$profile.name",
            image: "$profile.image"
          }
        }
      },
      { ...search }
    ]);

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

const listMyOrderMarketplacePurchaseItem = async (data: IListMyOrderMarketplacePurchaseItem) => {
  try {
    let search: any = { $match: {} }
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    if (
      data &&
      data.search
    ) {
      search = {
        $match: { 'purchaseItem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' } }
      }
    }
    const query = {
      $match: { 'purchaseOrder.profile._id': data.userId, 'purchaseOrder.status': { $ne: PURCHASE_SC_STATUS[2] } }
    }

    const count = await MarketplacePurchaseItemModel.aggregate([
      {
        "$lookup":
        {
          "from": "marketplacepurchaseorders",
          "localField": "_id",
          "foreignField": "purchaseItem",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currency",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
            {
              "$lookup":
              {
                "from": "profiles",
                "localField": "profile",
                "foreignField": "_id",
                "as": "profile"
              }
            },
            { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            {
              $group: {
                _id: "$purchaseItem",
                lastDoc: { $last: "$$ROOT" }
              }
            },
            { $replaceRoot: { newRoot: "$lastDoc" } },
          ],
          "as": "marketplacePurchaseOrder"
        }
      },
      {
        $project:
        {
          _id: 0,
          purchaseItem: {
            _id: "$_id",
            name: "$name",
            image: "$image",
            chain: {
              _id: "$chain._id",
              icon: { $ifNull: ["$chain.image", null] },
              name: { $ifNull: ["$chain.name", null] }
            },
          },
          purchaseOrder: {
            $cond: {
              if: { $gt: [{ $size: "$marketplacePurchaseOrder" }, 0] },
              then: {
                _id: { $arrayElemAt: ["$marketplacePurchaseOrder._id", 0] },
                price: { $arrayElemAt: ["$marketplacePurchaseOrder.price", 0] },
                amount: { $arrayElemAt: ["$marketplacePurchaseOrder.amount", 0] },
                scStatus: { $arrayElemAt: ["$marketplacePurchaseOrder.scStatus", 0] },
                createdAt: { $toLong: { $arrayElemAt: ["$marketplacePurchaseOrder.createdAt", 0] } },
                currency: {
                  _id: { $arrayElemAt: ["$marketplacePurchaseOrder.currency._id", 0] },
                  icon: { $arrayElemAt: ["$marketplacePurchaseOrder.currency.icon", 0] },
                  name: { $arrayElemAt: ["$marketplacePurchaseOrder.currency.name", 0] },
                },
                profile: {
                  _id: { $arrayElemAt: ["$marketplacePurchaseOrder.profile._id", 0] },
                  image: { $arrayElemAt: ["$marketplacePurchaseOrder.profile.image", 0] },
                  name: { $arrayElemAt: ["$marketplacePurchaseOrder.profile.name", 0] },
                },
              },
              else: {}
            }
          },
        }
      },
      {
        ...query
      },
      {
        ...search
      },
      {
        $count: "total"
      }
    ])

    const result = await MarketplacePurchaseItemModel.aggregate([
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
          "from": "marketplacepurchaseorders",
          "localField": "_id",
          "foreignField": "purchaseItem",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currency",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
            {
              "$lookup":
              {
                "from": "profiles",
                "localField": "profile",
                "foreignField": "_id",
                "as": "profile"
              }
            },
            { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            {
              $group: {
                _id: "$purchaseItem",
                lastDoc: { $last: "$$ROOT" }
              }
            },
            { $replaceRoot: { newRoot: "$lastDoc" } },
          ],
          "as": "marketplacePurchaseOrder"
        }
      },
      {
        $project:
        {
          _id: 0,
          purchaseItem: {
            _id: "$_id",
            name: "$name",
            image: "$image",
            chain: {
              _id: "$chain._id",
              icon: { $ifNull: ["$chain.image", null] },
              name: { $ifNull: ["$chain.name", null] }
            },
          },
          purchaseOrder: {
            $cond: {
              if: { $gt: [{ $size: "$marketplacePurchaseOrder" }, 0] },
              then: {
                _id: { $arrayElemAt: ["$marketplacePurchaseOrder._id", 0] },
                price: { $arrayElemAt: ["$marketplacePurchaseOrder.price", 0] },
                amount: { $arrayElemAt: ["$marketplacePurchaseOrder.amount", 0] },
                status: { $arrayElemAt: ["$marketplacePurchaseOrder.scStatus", 0] },
                createdAt: { $toLong: { $arrayElemAt: ["$marketplacePurchaseOrder.createdAt", 0] } },
                currency: {
                  _id: { $arrayElemAt: ["$marketplacePurchaseOrder.currency._id", 0] },
                  icon: { $arrayElemAt: ["$marketplacePurchaseOrder.currency.image", 0] },
                  name: { $arrayElemAt: ["$marketplacePurchaseOrder.currency.symbol", 0] },
                },
                profile: {
                  _id: { $arrayElemAt: ["$marketplacePurchaseOrder.profile._id", 0] },
                  image: { $arrayElemAt: ["$marketplacePurchaseOrder.profile.image", 0] },
                  name: { $arrayElemAt: ["$marketplacePurchaseOrder.profile.name", 0] },
                },
              },
              else: {}
            }
          },
        }
      },
      {
        $sort: {
          "purchaseOrder.createdAt": -1
        }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        ...query
      },
      {
        ...search
      }
    ])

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

const listMarketplacePurchaseComplete = async (data: IListMarketplacePurchaseComplete) => {
  try {
    let search: any = { $match: {} }
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    if (
      data &&
      data.search
    ) {
      search = {
        $match: { 'purchaseitem.name': { '$regex': await prepareQuery(data.search), '$options': 'i' } }
      }
    }

    const count = await MarketplacePurchaseOrderModel.aggregate([
      {
        $match: { scStatus: PURCHASE_SC_STATUS[2] }
      },
      {
        $lookup: {
          from: "marketplacepurchaseitems",
          localField: "purchaseItem",
          foreignField: "_id",
          as: "marketplacepurchaseitem"
        }
      },
      { $unwind: { path: "$marketplacepurchaseitem", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          purchaseitem: {
            name: "$marketplacepurchaseitem.name",
          }
        }
      },
      { ...search },
      {
        $count: "total"
      }
    ]);

    const result = await MarketplacePurchaseOrderModel.aggregate([
      {
        $match: { scStatus: PURCHASE_SC_STATUS[2] }
      },
      {
        $sort: { createdAt: -1 }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      },
      {
        $lookup: {
          from: "marketplacepurchaseitems",
          localField: "purchaseItem",
          foreignField: "_id",
          "pipeline": [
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
          as: "marketplacepurchaseitem"
        }
      },
      { $unwind: { path: "$marketplacepurchaseitem", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "profiles",
          localField: "profile",
          foreignField: "_id",
          as: "profile"
        }
      },
      { $unwind: { path: "$profile", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          purchaseitem: {
            _id: "$marketplacepurchaseitem._id",
            name: "$marketplacepurchaseitem.name",
            image: "$marketplacepurchaseitem.image",
            chain: {
              _id: "$marketplacepurchaseitem.chain._id",
              name: "$marketplacepurchaseitem.chain.name",
              icon: "$marketplacepurchaseitem.chain.image"
            }
          },
          purchaseOrder: {
            _id: "$_id",
            amount: "$amount",
            price: "$price",
            status: "$scStatus",
            createdAt: { $toLong: "$createdAt" },
            profile: {
              _id: "$profile._id",
              name: "$profile.name",
              image: "$profile.image"
            }
          }
        }
      },
      { ...search }
    ]);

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

const detailCompleteMarketplacePurchase = async (data: IDetailCompleteMarketplacePurchase) => {
  try {

    const result = await MarketplacePurchaseOrderModel.aggregate([
      {
        $match: { _id: ObjectId(data.purchaseOrderId.toString()) }
      },
      {
        $lookup: {
          from: "marketplacepurchaseitems",
          localField: "purchaseItem",
          foreignField: "_id",
          "pipeline": [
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
          as: "marketplacepurchaseitem"
        }
      },
      { $unwind: { path: "$marketplacepurchaseitem", preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: "profiles",
          localField: "profile",
          foreignField: "_id",
          as: "profile"
        }
      },
      { $unwind: { path: "$profile", preserveNullAndEmptyArrays: true } },
      {
        "$lookup":
        {
          "from": "marketplacepurchases",
          "localField": "_id",
          "foreignField": "purchaseOrder",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currency",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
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
          ],
          "as": "marketplacePurchase"
        }
      },
      {
        $project: {
          _id: 0,
          purchaseitem: {
            _id: "$marketplacepurchaseitem._id",
            name: "$marketplacepurchaseitem.name",
            image: "$marketplacepurchaseitem.image",
            address: "$marketplacepurchaseitem.address",
            tokenStadard: "$marketplacepurchaseitem.tokenStadard",
            tokenId: "$marketplacepurchaseitem.tokenId",
            createdAt: { $toLong: "$marketplacepurchaseitem.createdAt" },
            chain: {
              _id: "$marketplacepurchaseitem.chain._id",
              name: "$marketplacepurchaseitem.chain.name",
              icon: "$marketplacepurchaseitem.chain.image"
            }
          },
          purchaseOrder: {
            _id: "$_id",
            amount: "$amount",
            price: "$price",
            status: "$scStatus",
            createdAt: { $toLong: "$createdAt" },
            profile: {
              _id: "$profile._id",
              name: "$profile.name",
              image: "$profile.image"
            }
          },
          purchase: {
            '$map': {
              'input': '$marketplacePurchase',
              'as': 'marketplacePurchase',
              'in': {
                '_id': '$$marketplacePurchase._id',
                'price': '$$marketplacePurchase.price',
                'amount': '$$marketplacePurchase.amount',
                'sumPrice': { $multiply: [ { $toDouble: '$$marketplacePurchase.price' }, { $toInt: '$$marketplacePurchase.amount' } ] },
                'currency': {
                  _id: { $ifNull: ["$$marketplacePurchase.currency._id", null] },
                  icon: { $ifNull: ["$$marketplacePurchase.currency.symbol", null] },
                  name: { $ifNull: ["$$marketplacePurchase.currency.currencyName", null] },
                },
                'profile': {
                  _id: { $ifNull: ["$$marketplacePurchase.seller._id", null] },
                  image: { $ifNull: ["$$marketplacePurchase.seller.image", null] },
                  name: { $ifNull: ["$$marketplacePurchase.seller.name", null] },
                },
              }
            }
          },
        }
      },
    ]);

    if (result.length > 0) {
      if (result[0].purchaseOrder.profile._id.toString() != data.userId.toString()) {
        throw `You are not the owner of this purchaseOrder`
      }
    }

    return {
      data: result.length > 0 ? result[0] : {},
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailOwnerMarketplacePurchaseItem = async (data: IDetailOwnerMarketplacePurchaseItem) => {
  try {

    const result = await MarketplacePurchaseItemModel.aggregate([
      {
        $match: { _id: ObjectId(data.purchaseItemId.toString()) }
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
          "from": "marketplacepurchaseorders",
          "localField": "_id",
          "foreignField": "purchaseItem",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "stablecoins",
                "localField": "currency",
                "foreignField": "_id",
                "as": "currency"
              }
            },
            { "$unwind": { "path": "$currency", "preserveNullAndEmptyArrays": true } },
            {
              "$lookup":
              {
                "from": "profiles",
                "localField": "profile",
                "foreignField": "_id",
                "as": "profile"
              }
            },
            { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
            {
              $addFields: {
                priceNumeric: { $toDouble: "$price" }
              }
            },
            {
              $sort: {
                priceNumeric: -1,
                createdAt: -1
              }
            },
            {
              $project: {
                priceNumeric: 0
              }
            }
          ],
          "as": "marketplacePurchaseOrder"
        }
      },
      {
        $project:
        {
          _id: 0,
          purchaseItem: {
            _id: "$_id",
            name: "$name",
            image: "$image",
            address: "$address",
            tokenStadard: "$tokenStadard",
            tokenId: "$tokenId",
            createdAt: { $toLong: "$createdAt" },
            chain: {
              _id: "$chain._id",
              icon: { $ifNull: ["$chain.image", null] },
              name: { $ifNull: ["$chain.name", null] }
            },
          },
          purchaseOrder: {
            '$map': {
              'input': '$marketplacePurchaseOrder',
              'as': 'marketplacePurchaseOrder',
              'in': {
                '_id': '$$marketplacePurchaseOrder._id',
                'price': '$$marketplacePurchaseOrder.price',
                'amount': '$$marketplacePurchaseOrder.amount',
                'currency': {
                  _id: { $ifNull: ["$$marketplacePurchaseOrder.currency._id", null] },
                  icon: { $ifNull: ["$$marketplacePurchaseOrder.currency.symbol", null] },
                  name: { $ifNull: ["$$marketplacePurchaseOrder.currency.currencyName", null] },
                },
                'profile': {
                  _id: { $ifNull: ["$$marketplacePurchaseOrder.profile._id", null] },
                  image: { $ifNull: ["$$marketplacePurchaseOrder.profile.image", null] },
                  name: { $ifNull: ["$$marketplacePurchaseOrder.profile.name", null] },
                  isOwner: {
                    $cond: {
                      if: { $eq: ["$$marketplacePurchaseOrder.profile._id", data.userId] },
                      then: true,
                      else: false
                    }
                  }
                },
              }
            }
          },
          purchaseOrderCount: { $size: { $ifNull: ["$marketplacePurchaseOrder", []] } }
        }
      },
    ])

    if (result.length > 0) {
      result[0].purchaseOrder.forEach((order, index) => {
        order.number = index + 1;
      });
    }

    return {
      data: result.length > 0 ? result[0] : {},
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listMarketplacePurchaseOrder,
  createMarketplacePurchase,
  listPopularMarketplacePurchaseItem,
  listMarketplacePurchaseRecently,
  listMyOrderMarketplacePurchaseItem,
  listMarketplacePurchaseComplete,
  detailCompleteMarketplacePurchase,
  detailOwnerMarketplacePurchaseItem,
}