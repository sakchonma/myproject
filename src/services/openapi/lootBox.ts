import LootBoxModel from "../../models/lootBox"
import LootBoxItemModel from "../../models/lootBoxItem"
import LootBoxKeyOpenModel from "../../models/lootBoxKeyOpen"
import LootBoxRequestIdModel from "../../models/lootBoxRequestId"
import TransactionLootBoxModel from "../../models/transactionLootBox"
import BalanceModel from "../../models/balance"
import ProfileModel from "../../models/profile"
import { SC_STATUS, SC_STATUS_FILTER, MIN_PROBABILITY, EVENT_TYPE, MATIC_CONVERT, TYPE_ACTION, CURRENCY } from "../../consts/lootBox"
import {
  ICreateLootBox,
  ICreateLootboxOpenKey,
  IListLootboxKeyUser,
  IListLootboxProject,
  IQueryLootboxProject,
  IDetailLootboxProject,
  IListLootboxProjectKey,
  IListLootboxUserItem,
  IListLootboxProjectUserItem,
  IDetailLootboxProjectKey,
  IDetailLootboxProjectItemUser,
  ICategoryLootbox,
  IListTransactionEvent,
  IDetailBalance,
  IUpdateLootBoxProfile,
  IDetailProfileUser,
  IStatusLootboxProject,
  IItemRandom,
  IListLootBoxItem,
  IListLootBoxUser,
  IListLootboxRandomHistory,
  IDetailRandomLootBox
} from "../../types/lootBox"
import { FEATURE } from "../../consts/feature"
import { mintBoxKey, canMintBoxKey, createBoxForBoxOwner, canCreateBoxForBoxOwner, getBalanceByAddress } from "../../helpers/contract/lootBox"
import { checkDuplicateItem } from '../../helpers/lootBox'
import { prepareQuery } from "../../helpers/query"
import { pinImageToPinata, pinMetaToPinata } from "../../helpers/ipfs"
import {
  escapeRegExp
} from "../../helpers/query"
import {
  checkUrlImage,
} from "../../helpers/validateFunction"
import {
  checkOpenApiKeyExists
} from "../../helpers/openapi"

import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const createLootBox = async (data: ICreateLootBox) => {
  try {
    let totalProbability = 0
    let toSmartContract = []
    const checkKey = await checkOpenApiKeyExists(data.userId, FEATURE[3])
    if (!checkKey) {
      throw `You don’t have permission to use this Open API feature.`
    }

    // Check if there are any duplicate item names in the list.
    const isDuplicateItem = await checkDuplicateItem(data.item)
    if (isDuplicateItem) {
      throw `Duplicate item names in your list`
    }

    // Loop through each item in the provided data.
    for (let i = 0; i < data.item.length; i++) {
      const probability = parseFloat(data.item[i].probability)
      // Check if the item's probability is less than a minimum.
      if (probability < MIN_PROBABILITY) {
        throw `The items' probabilities must be greater than ${MIN_PROBABILITY}.`
      }
      // Check if the item's probabilities are in ascending order.
      if (i > 0 && probability < parseFloat(data.item[i - 1].probability)) {
        throw `The items' probabilities must be in ascending order.`
      }
      // Prepare data for the smart contract
      totalProbability += probability
      toSmartContract.push({ itemName: data.item[i].name, probability: (probability * 100000000).toString() })
    }
    // Check if the total probability of items equals 100.
    if (totalProbability !== 100) {
      throw `Please allocate the probability such that their sum equals 100.`
    }
    let pinMetaUrl = ""
    // Check if it's possible to create the loot box based on user's balance and other factors.
    const canCreate = await canCreateBoxForBoxOwner(toSmartContract, data.address, pinMetaUrl)
    if (!canCreate) {
      throw `Please make a deposit to increase your balance.`
    }

    // Upload the loot box image to Pinata
    const pinImageUrl = await pinImageToPinata(data.image)
    pinMetaUrl = await pinMetaToPinata({
      name: data.name,
      description: data.description,
      external_url: "https://uponly.com",
      image: pinImageUrl,
    })

    // Create the loot box on the smart contract and get the result.
    const isSuccessCreate: any = await createBoxForBoxOwner(toSmartContract, data.address, pinMetaUrl)

    if (isSuccessCreate) {
      if (isSuccessCreate.status !== true) {
        const regex = new RegExp(/(^Returned error: execution reverted: \[.*] )/g)
        const message = isSuccessCreate.message.replace(regex, "")
        throw message
      }
    } else {
      throw `Smart contract ERROR!`
    }

    // Create a new LootBoxModel instance and save it to DB.
    const dateTime = new Date().getTime()
    const newLootBox = new LootBoxModel({
      name: data.name,
      profile: data.userId,
      description: data.description,
      image: data.image,
      boxId: null,
      txHash: isSuccessCreate.transactionHash,
      scStatus: SC_STATUS[1],
      category: data.category,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newLootBox.save()

    // Create and save LootBoxItemModel
    for (let i = 0; i < data.item.length; i++) {
      const newLootBoxItem = new LootBoxItemModel({
        lootBox: newLootBox._id,
        name: data.item[i].name,
        description: data.item[i].description,
        probability: data.item[i].probability,
        type: data.item[i].type,
        image: data.item[i].image,
        profile: data.userId,
        itemId: data.item[i].itemId,
        itemAddress: data.item[i].itemAddress,
        metadata: data.item[i].metadata,
        color: data.item[i].color,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await newLootBoxItem.save()
    }

    return {
      data: {
        lootboxId: newLootBox._id,
        message: "The complexity of this smart contract demands thorough evaluation, which may take a moment to complete."
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const generateKeyOpen = async (data: ICreateLootboxOpenKey) => {
  try {
    const checkKey = await checkOpenApiKeyExists(data.userId, FEATURE[3])
    if (!checkKey) {
      throw `You don’t have permission to use this Open API feature.`
    }

    // Find the loot box with the provided boxId and userId.
    const foundLootBox = await LootBoxModel.findOne({
      boxId: data.boxId,
      profile: data.userId
    }).select({ _id: 1, boxId: 1 }).lean()

    // If the loot box is not found, throw an error.
    if (!foundLootBox) {
      throw `This lootbox is not yours.`
    }
    // Check if the user has enough balance to mint the box key.
    const isEnoughBalance = await canMintBoxKey(data)
    if (!isEnoughBalance) {
      throw `Please make a deposit to increase your balance`
    }
    let keys = []
    const date = new Date()
    // Loop through each key requested by the user.
    for (let i = 0; i < data.keyFor.length; i++) {
      let mintBoxKeySuccess = null
      // Mint a box key for the specified box and address.
      if (process.env.LOOTBOX_ADDRESS) {
        mintBoxKeySuccess = await mintBoxKey(data.boxId, data.keyFor[i].address, data.keyFor[i].amount)
        if (!mintBoxKeySuccess || mintBoxKeySuccess.status !== true) {
          throw `Smart contact ERROR!`
        }
      }
      // Push key details to the keys array.
      keys.push({
        address: data.keyFor[i].address,
        amount: data.keyFor[i].amount
      })
      // Update in the LootBoxKeyOpenModel DB.
      await LootBoxKeyOpenModel.findOneAndUpdate({
        lootBox: foundLootBox._id,
        address: data.keyFor[i].address,
        profile: data.userId
      }, {
        $inc: {
          amountKey: data.keyFor[i].amount
        },
        updatedAt: date
      }, { upsert: true, setDefaultsOnInsert: true }).collation({
        locale: "en",
        strength: 2,
      })
    }

    return {
      data: {
        boxId: data.boxId,
        keyFor: keys,
        description: "This key is the tool for randomizing the assortment of items in the box."
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listLootboxKeyUser = async (data: IListLootboxKeyUser) => {
  try {
    let page = data.page
    let limit = data.limit
    let skip = 0
    const sort = { name: -1 }

    if (page != 0) {
      skip = page == 1 ? 0 : ((page - 1) * limit)
    }
    // Build query based on the userId
    const query: any = {
      profile: ObjectId(data.userId.toString())
    }
    // Filter lootbox name
    if (data.nameLootBox) {
      const escaped = await escapeRegExp(data.nameLootBox)
      query.name = {
        $regex: new RegExp(`^${escaped}`), $options: 'i'
      }
    }
    // Define the aggregation pipeline for get lootbox key information
    const queryResult: any = [{
      $match: query
    }, {
      $lookup: {
        from: "lootboxkeyopens",
        localField: "_id",
        foreignField: "lootBox",
        pipeline: [
          {
            $match: {
              address: data.address
            },
          },
          {
            $lookup: {
              from: "lootboxrequestids",
              localField: "_id",
              foreignField: "lootBoxKeyOpen",
              pipeline: [{
                $count: "total"
              }
              ],
              as: "lootBoxRequest",
            }
          },
          { "$unwind": { "path": "$lootBoxRequest", "preserveNullAndEmptyArrays": true } },
          {
            $group:
            {
              _id: "$lootBox",
              amountAllKey: { $sum: "$amountKey" },
              usedKey: { $sum: { $cond: [{ $eq: [{ $type: "$lootBoxRequest.total" }, "missing"] }, 0, "$lootBoxRequest.total"] } },
              createdAt: { $first: "$createdAt" },
            },
          }
        ],
        as: "lootBoxKeyOpen",
      }
    },
    { "$unwind": { "path": "$lootBoxKeyOpen" } },
    {
      $project: {
        name: "$name",
        description: "$description",
        image: "$image",
        boxId: "$boxId",
        banner: "https://kingdomofservice-test.s3.eu-central-1.amazonaws.com/banner/test/b426fdfbd54860b574dd131fc48727e4.test.png",
        keyAll: {
          $ifNull: ["$lootBoxKeyOpen.amountAllKey", 0]
        },
        keyOpen: {
          $subtract: ['$lootBoxKeyOpen.amountAllKey', "$lootBoxKeyOpen.usedKey"]
        }
      }
    }]

    // get the total count of lootboxes matching the query
    const allLootBox = await LootBoxModel.aggregate([
      ...queryResult,
      {
        $count: "total"
      }
    ]).collation({
      locale: "en",
      strength: 2,
    })

    const count = allLootBox.length > 0 ? allLootBox[0].total : 0
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    // Apply sort, skip, and limit based on the page
    if (page !== 0) {
      queryResult.push({ $sort: sort }, { $skip: skip }, { $limit: limit })
    } else {
      queryResult.push({ $sort: sort })
    }

    // Execute the final aggregation query to get lootbox data
    const result = await LootBoxModel.aggregate(queryResult)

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

const listLootboxProject = async (data: IListLootboxProject) => {
  try {
    let query: IQueryLootboxProject = {}
    const page: number = data && data.page ? data.page : 0
    const limit: number = data && data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = { createdAt: -1 }
    // Check if the provided scStatus is valid if not, throw an error
    if (data.scStatus && !SC_STATUS_FILTER.includes(data.scStatus)) {
      throw `scStatus is invalid`
    }
    // add filter to lootbox name to query
    if (
      data &&
      data.nameLootBox
    ) {
      query.name = { '$regex': await prepareQuery(data.nameLootBox), '$options': 'i' }
    }
    // add filter to lootbox profile to query
    query.profile = ObjectId(data.userId.toString())

    // Get the count of lootbox that match the query
    const count: number = await LootBoxModel.countDocuments(query)
    // Perform an aggregation to get lootbox project data
    const result = await LootBoxModel.aggregate([
      {
        $match: query
      },
      {
        $lookup: {
          from: 'lootboxitems',
          localField: '_id',
          foreignField: 'lootBox',
          as: 'lootboxitem',
        },
      },
      {
        $project: {
          _id: 0,
          box: {
            boxId: {
              $ifNull: ["$boxId", null]
            },
            name: {
              $ifNull: ["$name", null]
            },
            description: {
              $ifNull: ["$description", null]
            },
            image: {
              $ifNull: ["$image", null]
            },
            item: {
              $ifNull: [{ $size: "$lootboxitem" }, null]
            },
            banner: "https://kingdomofservice-test.s3.eu-central-1.amazonaws.com/banner/test/b426fdfbd54860b574dd131fc48727e4.test.png",
            createdAt: {
              $ifNull: [{ $toLong: "$createdAt" }, null]
            },
          }
        },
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
    ]).collation({
      locale: "en",
      strength: 2,
    });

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

const detailLootboxProject = async (data: IDetailLootboxProject) => {
  try {
    // Perform an aggregation to get detailed lootbox information
    const result = await LootBoxModel.aggregate([
      {
        $match: {
          boxId: data.boxId.toString(),
          profile: data.userId
        }
      },
      {
        $lookup: {
          from: 'lootboxitems',
          localField: '_id',
          foreignField: 'lootBox',
          pipeline: [
            {
              "$sort": {
                probability: 1
              }
            }],
          as: 'lootboxitem',
        },
      },
      {
        $project: {
          _id: 0,
          box: {
            boxId: {
              $ifNull: ["$boxId", null]
            },
            name: {
              $ifNull: ["$name", null]
            },
            description: {
              $ifNull: ["$description", null]
            },
            image: {
              $ifNull: ["$image", null]
            },
            category: {
              $ifNull: ["$category", null]
            },
            banner: "https://kingdomofservice-test.s3.eu-central-1.amazonaws.com/banner/test/b426fdfbd54860b574dd131fc48727e4.test.png",
          },
          item: {
            '$map': {
              'input': '$lootboxitem',
              'as': 'lootboxitem',
              'in': {
                'name': {
                  $ifNull: ['$$lootboxitem.name', null]
                },
                'description': {
                  $ifNull: ['$$lootboxitem.description', null]
                },
                'itemId': {
                  $ifNull: ['$$lootboxitem.itemId', null]
                },
                'image': {
                  $ifNull: ['$$lootboxitem.image', null]
                },
                'color': {
                  $ifNull: ['$$lootboxitem.color', null]
                },
                'probability': {
                  $ifNull: ['$$lootboxitem.probability', null]
                },
                'type': {
                  $ifNull: ['$$lootboxitem.type', null]
                },
              }
            }
          },
        },
      },
    ]).collation({
      locale: "en",
      strength: 2,
    });

    return {
      data: result.length > 0 ? result[0] : {},
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listLootboxProjectKey = async (data: IListLootboxProjectKey) => {
  try {
    let query: IQueryLootboxProject = {}
    const page: number = data && data.page ? data.page : 0
    const limit: number = data && data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = { createdAt: -1 }

    // Get lootbox information based on the provided boxId
    const resultLootBox = await LootBoxModel.findOne({ boxId: data.boxId })
      .select({
        _id: 1,
        boxId: 1,
        name: 1,
        description: 1,
        image: 1,
        profile: 1,
      }
      ).lean()
    // Check if the lootbox exists
    if (!resultLootBox) {
      throw `boxId is not found`
    }
    // Check if the user is the owner of the lootbox
    if (resultLootBox && (resultLootBox.profile.toString() != data.userId.toString())) {
      throw `You are not an owner`
    }
    // Build the query to get lootbox keys
    query.profile = ObjectId(data.userId.toString())
    query.lootBox = ObjectId(resultLootBox._id)
    if (data.addressUser) {
      query.address = data.addressUser
    }
    // Get the count of lootbox keys that match the query
    const count: number = await LootBoxKeyOpenModel.countDocuments(query)
    // Perform an aggregation to get lootbox key information
    const resultKeyOpen = await LootBoxKeyOpenModel.aggregate([
      {
        $match: query
      },
      {
        $lookup: {
          from: 'lootboxrequestids',
          localField: '_id',
          foreignField: 'lootBoxKeyOpen',
          as: 'lootboxrequestids',
        },
      },
      {
        $project: {
          _id: 0,
          'address': {
            $ifNull: ['$address', null]
          },
          'amountKey': {
            $ifNull: ['$amountKey', null]
          },
          'createdAt': { $ifNull: [{ $toLong: "$createdAt" }, null] },
          'keyUse': {
            '$sum': {
              '$map': {
                'input': '$lootboxrequestids',
                'as': 'request',
                'in': {
                  '$cond': [
                    { '$eq': ['$$request.lootBoxKeyOpen', '$_id'] },
                    '$$request.amount',
                    0
                  ]
                }
              }
            }
          },
          'isUsedFull': {
            $eq: ['$amountKey', {
              $size: {
                '$filter': {
                  'input': '$lootboxrequestids',
                  'as': 'request',
                  'cond': { '$eq': ['$$request.lootBoxKeyOpen', '$_id'] }
                }
              }
            }]
          }
        },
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
    ]).collation({
      locale: "en",
      strength: 2,
    });

    // Adding an amountAllKey,amountUsedKeyAll to all lootbox
    let finalResult = {}
    if (resultLootBox) {
      finalResult = { box: resultLootBox, key: resultKeyOpen.length > 0 ? resultKeyOpen : [] }

      const amountAllKey = finalResult['key'].reduce((sum, item) => sum + item.amountKey, 0);
      const amountUsedKeyAll = finalResult['key'].reduce((sum, item) => sum + item.keyUse, 0);

      finalResult['box'].amountAllKey = amountAllKey;
      finalResult['box'].amountUsedKeyAll = amountUsedKeyAll;
      finalResult['box'].banner = "https://kingdomofservice-test.s3.eu-central-1.amazonaws.com/banner/test/b426fdfbd54860b574dd131fc48727e4.test.png";
    }

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: finalResult,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listLootboxUserItem = async (data: IListLootboxUserItem) => {
  try {

    //Check search query
    let query: any = {}
    if (
      data &&
      data.nameLootBox
    ) {
      query["lootBox.name"] = { '$regex': await prepareQuery(data.nameLootBox), '$options': 'i' }
    }


    const page: number = data.page
    const limit: number = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = { createdAt: 1 }

    //Count Total Key
    const totalKeyOpen = await LootBoxKeyOpenModel.aggregate([{
      $match: {
        address: data.address,
        profile: ObjectId(data.userId.toString())
      },
    },
    {
      $lookup: {
        from: 'lootboxes',
        localField: 'lootBox',
        foreignField: '_id',
        as: 'lootBox',
      }
    },
    {
      $match: query
    },
    { $count: 'total' }]).collation({ locale: 'en', strength: 2 })

    //If don't have any key then return empty list.
    const count = totalKeyOpen.length > 0 ? totalKeyOpen[0].total : 0
    if (count < skip) {
      return {
        count: count,
        current: page,
        limit: limit,
        data: [],
      }
    }

    //Init query without pagination
    const queryList: any = [{
      $match: {
        address: data.address,
        profile: ObjectId(data.userId.toString())
      }
    }, {
      $lookup: {
        from: 'lootboxes',
        localField: 'lootBox',
        foreignField: '_id',
        as: 'lootBox',
      }
    },
    { "$unwind": { "path": "$lootBox", "preserveNullAndEmptyArrays": true } },
    {
      $match: query
    },
    {
      $lookup: {
        from: 'lootboxrequestids',
        as: 'lootboxrequestids',
        let: { lootBoxKeyOpenId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ['$lootBoxKeyOpen', '$$lootBoxKeyOpenId']
              }
            },
          }, {
            $group: {
              _id: "$lootBoxKeyOpen",
              totalAmount: { $sum: "$amount" }
            }
          }
        ],
      },
    },
    { "$unwind": { "path": "$lootboxrequestids", "preserveNullAndEmptyArrays": true } },
    {
      '$addFields': {
        usedKey: {
          $ifNull: ["$lootboxrequestids.totalAmount", 0]
        }
      }
    },
    {
      $sort: sort
    },
    {
      $project: {
        _id: 0,
        box: {
          boxId: {
            $ifNull: ["$lootBox.boxId", null]
          },
          name: {
            $ifNull: ["$lootBox.name", null]
          },
          description: {
            $ifNull: ["$lootBox.description", null]
          },
          image: {
            $ifNull: ["$lootBox.image", null]
          },
          amountKey: {
            $ifNull: ["$amountKey", null]
          },
          banner: "https://kingdomofservice-test.s3.eu-central-1.amazonaws.com/banner/test/b426fdfbd54860b574dd131fc48727e4.test.png",
          usedKey: {
            $ifNull: ["$usedKey", 0]
          },
          remainingKey: {
            $subtract: ['$amountKey', "$usedKey"]
          },
          category: {
            $ifNull: ["$lootBox.category", null]
          },
          createdAt: {
            $ifNull: [{ $toLong: '$lootBox.createdAt' }, null]
          },
        }
      }
    }]

    // If pagination is not zero then return pagination
    if (page !== 0) {
      queryList.push({ $skip: skip }, { $limit: limit })
    }

    const foundOpenKey = await LootBoxKeyOpenModel.aggregate([...queryList]).collation({ locale: 'en', strength: 2 })
    return {
      count,
      current: page,
      limit: limit,
      data: foundOpenKey.length > 0 ? foundOpenKey : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listLootboxProjectItemUser = async (data: IListLootboxProjectUserItem) => {
  try {
    // Get lootbox data for the specified user and address
    const resultLootBox = await LootBoxModel.aggregate([
      {
        $match: {
          profile: ObjectId(data.userId.toString()),
        }
      },
      {
        $lookup: {
          from: 'lootboxkeyopens',
          let: { lootBoxId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$lootBox', '$$lootBoxId'] },
                    { $eq: ['$address', data.address] }
                  ]
                }
              },
            },
          ],
          as: 'lootboxkeyopen'
        }
      },
      { "$unwind": { "path": "$lootboxkeyopen", "preserveNullAndEmptyArrays": true } },
      {
        $lookup: {
          from: 'lootboxrequestids',
          localField: 'lootboxkeyopen._id',
          foreignField: 'lootBoxKeyOpen',
          as: 'lootboxrequestids',
        },
      },
      {
        $match: {
          'lootboxkeyopen.address': data.address,
        }
      },
      {
        $project: {
          _id: 0,
          lootboxId: {
            $ifNull: ["$_id", null]
          },
          boxId: {
            $ifNull: ["$boxId", null]
          },
          name: {
            $ifNull: ["$name", null]
          },
          description: {
            $ifNull: ["$description", null]
          },
          image: {
            $ifNull: ["$image", null]
          },
          amountAllKey: {
            $sum: "$lootboxkeyopen.amountKey"
          },
          amountKey: {
            $ifNull: ['$lootboxkeyopen.amountKey', null],
          },
          banner: "https://kingdomofservice-test.s3.eu-central-1.amazonaws.com/banner/test/b426fdfbd54860b574dd131fc48727e4.test.png",
          keyUse: {
            $sum: {
              $map: {
                input: '$lootboxrequestids',
                as: 'request',
                in: {
                  $cond: [
                    { $eq: ['$$request.lootBoxKeyOpen', '$lootboxkeyopen._id'] },
                    '$$request.amount',
                    0,
                  ],
                },
              },
            },
          },
        },
      },
      {
        $addFields: {
          remainingKey: { $subtract: ['$amountKey', '$keyUse'] },
        },
      },
    ]).collation({
      locale: "en",
      strength: 2,
    });
    // Get lootbox items data for the specified address
    const resultItem = await LootBoxRequestIdModel.aggregate([
      {
        $match: {
          address: data.address
        }
      },
      { "$unwind": { "path": "$lootBoxItem" } },
      {
        $group: {
          _id: "$lootBoxItem",
          total: { $sum: 1 },
          createdAt: { $first: "$createdAt" },
        }
      },
      {
        $lookup: {
          from: 'lootboxitems',
          localField: '_id',
          foreignField: '_id',
          as: 'lootBoxItem',
        },
      },
      { "$unwind": { "path": "$lootBoxItem", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          lootBox: {
            $ifNull: ['$lootBoxItem.lootBox', null],
          },
          name: {
            $ifNull: ['$lootBoxItem.name', null],
          },
          description: {
            $ifNull: ['$lootBoxItem.description', null],
          },
          image: {
            $ifNull: ['$lootBoxItem.image', null],
          },
          type: {
            $ifNull: ['$lootBoxItem.type', null],
          },
          metadata: {
            $ifNull: ['$lootBoxItem.metadata', null],
          },
          probability: {
            $ifNull: ['$lootBoxItem.probability', null],
          },
          total: {
            $ifNull: ['$total', null],
          },
          createdAt: {
            $ifNull: [{ $toLong: '$lootBoxItem.createdAt' }, null],
          },
        },
      },
      { $sort: { createdAt: -1 } }
    ]).collation({ locale: 'en', strength: 2 });

    // Map and group lootbox items by lootbox
    const mappedBoxData = resultLootBox.map(box => {
      const items = resultItem.filter(item => item.lootBox.toString() === box.lootboxId.toString()).map(({ lootBox, ...rest }) => rest);
      return {
        box: {
          ...box,
        },
        items
      };
    });

    return {
      data: mappedBoxData
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailLootboxProjectKey = async (data: IDetailLootboxProjectKey) => {
  try {
    // Check if the user is the owner of the lootbox
    const checkOwner = await LootBoxModel.findOne({ _id: ObjectId(data.lootBoxId.toString()) }).select({ _id: 1, profile: 1 }).lean()
    if (checkOwner && (checkOwner.profile.toString() != data.userId.toString())) {
      throw `You are not owner of this lootbox`
    }
    // Get lootbox data for the specified lootboxId and address
    const resultLootBox = await LootBoxModel.aggregate([
      {
        $match: {
          _id: ObjectId(data.lootBoxId.toString()),
        }
      },
      {
        $lookup: {
          from: 'lootboxkeyopens',
          let: { lootBoxId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$lootBox', '$$lootBoxId'] },
                    { $eq: ['$address', data.address] }
                  ]
                }
              },
            },
          ],
          as: 'lootboxkeyopen'
        }
      },
      { "$unwind": { "path": "$lootboxkeyopen", "preserveNullAndEmptyArrays": true } },
      {
        $lookup: {
          from: 'lootboxrequestids',
          localField: 'lootboxkeyopen._id',
          foreignField: 'lootBoxKeyOpen',
          as: 'lootboxrequestids',
        },
      },
      {
        $project: {
          _id: 0,
          lootboxId: {
            $ifNull: ["$_id", null]
          },
          name: {
            $ifNull: ["$name", null]
          },
          description: {
            $ifNull: ["$description", null]
          },
          image: {
            $ifNull: ["$image", null]
          },
          amountAllKey: {
            $sum: "$lootboxkeyopen.amountKey"
          },
          banner: "https://kingdomofservice-test.s3.eu-central-1.amazonaws.com/banner/test/b426fdfbd54860b574dd131fc48727e4.test.png",
          key: {
            address: {
              $ifNull: ['$lootboxkeyopen.address', null],
            },
            amountKey: {
              $ifNull: ['$lootboxkeyopen.amountKey', null],
            },
            keyUse: {
              $sum: {
                $map: {
                  input: '$lootboxrequestids',
                  as: 'request',
                  in: {
                    $cond: [
                      { $eq: ['$$request.lootBoxKeyOpen', '$lootboxkeyopen._id'] },
                      '$$request.amount',
                      0,
                    ],
                  },
                },
              },
            },
          },
        },
      },
    ]).collation({
      locale: "en",
      strength: 2,
    });

    // Get lootbox items data for the specified lootboxId and address
    const resultItem = await LootBoxRequestIdModel.aggregate([
      {
        $match: {
          lootBox: ObjectId(data.lootBoxId.toString()),
          address: data.address
        }
      },
      { "$unwind": { "path": "$lootBoxItem", "preserveNullAndEmptyArrays": true } },
      {
        $group: {
          _id: "$lootBoxItem",
          total: { $sum: 1 },
          probability: { $first: "$probability" },
        }
      },
      {
        $lookup: {
          from: 'lootboxitems',
          localField: '_id',
          foreignField: '_id',
          as: 'lootBoxItem',
        },
      },
      { "$unwind": { "path": "$lootBoxItem", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          name: {
            $ifNull: ['$lootBoxItem.name', null],
          },
          description: {
            $ifNull: ['$lootBoxItem.description', null],
          },
          itemId: {
            $ifNull: ['$lootBoxItem.itemId', null],
          },
          image: {
            $ifNull: ['$lootBoxItem.image', null],
          },
          type: {
            $ifNull: ['$lootBoxItem.type', null],
          },
          color: {
            $ifNull: ['$lootBoxItem.color', null],
          },
          probability: {
            $ifNull: ['$lootBoxItem.probability', null],
          },
          total: {
            $ifNull: ['$total', null],
          },
          createdAt: {
            $ifNull: [{ $toLong: '$lootBoxItem.createdAt' }, null],
          },
        },
      },
      { $sort: { probability: 1 } }
    ]).collation({ locale: 'en', strength: 2 });
    // Merge the lootbox project data and lootbox items
    const finalResult = resultLootBox.length > 0 ? { box: resultLootBox[0], Item: resultItem.length > 0 ? resultItem : [] } : {}

    return {
      data: finalResult
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailLootboxProjectItemUser = async (data: IDetailLootboxProjectItemUser) => {
  try {
    // Get lootbox project data for the specified lootboxId and address
    const resultLootBox = await LootBoxModel.aggregate([
      {
        $match: {
          _id: ObjectId(data.lootBoxId.toString()),
        }
      },
      {
        $lookup: {
          from: 'lootboxkeyopens',
          let: { lootBoxId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ['$lootBox', '$$lootBoxId'] },
                    { $eq: ['$address', data.address] }
                  ]
                }
              },
            },
          ],
          as: 'lootboxkeyopen'
        }
      },
      { "$unwind": { "path": "$lootboxkeyopen" } },
      {
        $lookup: {
          from: 'lootboxrequestids',
          localField: 'lootboxkeyopen._id',
          foreignField: 'lootBoxKeyOpen',
          as: 'lootboxrequestids',
        },
      },
      {
        $project: {
          _id: 0,
          lootboxId: {
            $ifNull: ["$_id", null]
          },
          name: {
            $ifNull: ["$name", null]
          },
          description: {
            $ifNull: ["$description", null]
          },
          image: {
            $ifNull: ["$image", null]
          },
          amountAllKey: {
            $sum: "$lootboxkeyopen.amountKey"
          },
          banner: "https://kingdomofservice-test.s3.eu-central-1.amazonaws.com/banner/test/b426fdfbd54860b574dd131fc48727e4.test.png",
          key: {
            address: {
              $ifNull: ['$lootboxkeyopen.address', null],
            },
            amountKey: {
              $ifNull: ['$lootboxkeyopen.amountKey', null],
            },
            keyUse: {
              $sum: {
                $map: {
                  input: '$lootboxrequestids',
                  as: 'request',
                  in: {
                    $cond: [
                      { $eq: ['$$request.lootBoxKeyOpen', '$lootboxkeyopen._id'] },
                      '$$request.amount',
                      0,
                    ],
                  },
                },
              },
            },
          },
        },
      },
    ]).collation({
      locale: "en",
      strength: 2,
    });
    // Get lootbox items data for the specified lootboxId and address
    const resultItem = await LootBoxRequestIdModel.aggregate([
      {
        $match: {
          lootBox: ObjectId(data.lootBoxId.toString()),
          address: data.address
        }
      },
      { "$unwind": { "path": "$lootBoxItem", "preserveNullAndEmptyArrays": true } },
      {
        $group: {
          _id: "$lootBoxItem",
          total: { $sum: 1 },
          createdAt: { $first: "$createdAt" },
        }
      },
      {
        $lookup: {
          from: 'lootboxitems',
          localField: '_id',
          foreignField: '_id',
          as: 'lootBoxItem',
        },
      },
      { "$unwind": { "path": "$lootBoxItem", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          name: {
            $ifNull: ['$lootBoxItem.name', null],
          },
          description: {
            $ifNull: ['$lootBoxItem.description', null],
          },
          itemId: {
            $ifNull: ['$lootBoxItem.itemId', null],
          },
          image: {
            $ifNull: ['$lootBoxItem.image', null],
          },
          type: {
            $ifNull: ['$lootBoxItem.type', null],
          },
          color: {
            $ifNull: ['$lootBoxItem.color', null],
          },
          probability: {
            $ifNull: ['$lootBoxItem.probability', null],
          },
          total: {
            $ifNull: ['$total', null],
          },
          createdAt: {
            $ifNull: [{ $toLong: '$lootBoxItem.createdAt' }, null],
          },
        },
      },
      { $sort: { createdAt: -1 } }
    ]).collation({ locale: 'en', strength: 2 });
    // Merge the lootbox project data and lootbox items
    const finalResult = resultLootBox.length > 0 ? { box: resultLootBox[0], Item: resultItem.length > 0 ? resultItem : [] } : {}

    return {
      data: finalResult
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const categoryLootbox = async (data: ICategoryLootbox) => {
  try {
    // Retrieve distinct categories from the 'LootBoxModel' collection
    const categories = await LootBoxModel.distinct('category', { profile: data.userId });

    // Return the distinct categories as the result
    return {
      data: categories,
    }
  } catch (error: any) {
    // Handle errors
    throw error.message ? error.message : error
  }
}

const listTransactionEvent = async (data: IListTransactionEvent) => {
  try {
    // Initialize an empty query object
    let query: any = {}

    // Set the 'toAddress' property from the input data to the query
    query.toAddress = data.address

    // Extract 'page' and 'limit' from input data, with default values
    const page: number = data && data.page ? data.page : 0
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Define sorting
    const sort = { blockNumber: -1 }

    // Input validation: Check if 'event' is provided and valid
    if (data.event && !EVENT_TYPE.includes(data.event)) {
      throw `Invalid event`
    }

    // Set 'transactionType' in the query based on the 'event'
    if (data.event == EVENT_TYPE[1]) {
      query.transactionType = EVENT_TYPE[1];
    }
    else if (data.event == EVENT_TYPE[2]) {
      query.transactionType = EVENT_TYPE[2];
    }

    // Get the count of matching documents in the database
    const count: number = await TransactionLootBoxModel.countDocuments(query).collation({
      locale: "en",
      strength: 2,
    })

    // Perform aggregation to retrieve data
    const result = await TransactionLootBoxModel.aggregate(
      [
        {
          $match: query
        },
        {
          $project:
          {
            // Project and handle null values for various fields
            _id: "$_id",
            transactionHash: {
              $ifNull: ["$transactionHash", null]
            },
            transactionType: {
              $ifNull: ["$transactionType", null]
            },
            amount: {
              $ifNull: ["$amount", null]
            },
            status: {
              $ifNull: ["$status", null]
            },
            additionalData: {
              $ifNull: ["$additionalData", null]
            },
            blockNumber: {
              $ifNull: ["$blockNumber", null]
            },
            fromAddress: {
              $ifNull: ["$fromAddress", null]
            },
            ending: {
              $ifNull: ["$toAddress", null]
            },
            createdAt: {
              $ifNull: [{ $toLong: "$createdAt" }, null]
            },
            updatedAt: {
              $ifNull: [{ $toLong: "$updatedAt" }, null]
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
      ]
    ).collation({
      locale: "en",
      strength: 2,
    })

    // Return the result along with pagination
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

const detailBalance = async (data: IDetailBalance) => {
  try {
    // Check if the data.type is valid
    if (!TYPE_ACTION.includes(data.type)) {
      throw `Invalid type.`; // Throw an error if it's not valid
    }

    let result: any;
    if (data.type === TYPE_ACTION[0]) { // Check if the type is the first type in the array
      const dateTime = new Date().getTime(); // Get the current timestamp
      const balance: any = await getBalanceByAddress(data.address); // Get balance by address
      const contractAddress = process.env.LOOTBOX_ADDRESS; // Get contract address from environment variables

      // Create an object with updated data
      const updatedData = {
        address: data.address,
        contractAddress,
        balance: balance / MATIC_CONVERT,
        currency: CURRENCY[0],
        createdAt: dateTime,
        updatedAt: dateTime,
      };

      // Update or insert the data in the database
      result = await BalanceModel.findOneAndUpdate(
        { address: data.address },
        updatedData,
        {
          upsert: true,
          setDefaultsOnInsert: true,
          new: true,
        }
      ).collation({
        locale: "en",
        strength: 2,
      });
    } else if (data.type === TYPE_ACTION[1]) { // Check if the type is the second type in the array
      // Retrieve balance data from the database
      result = await BalanceModel.findOne({ address: data.address }).lean().collation({
        locale: "en",
        strength: 2,
      });
    }

    // Prepare the response data
    const responseData = result
      ? {
        data: {
          address: result.address,
          balance: result.balance,
          currency: result.currency,
          createdAt: new Date(result.createdAt).getTime(),
          updatedAt: new Date(result.updatedAt).getTime(),
        },
      }
      : { data: {} };

    // Return the response data
    return responseData;
  } catch (error: any) {
    throw error.message ? error.message : error;
  }

}

const updateLootBoxProfile = async (data: IUpdateLootBoxProfile) => {
  try {
    // Check if lootboxBanner is provided and validate
    if (data.lootboxBanner) {
      await checkUrlImage(data.lootboxBanner.toString())
    }
    // Get the current timestamp
    const dateTime = new Date().getTime()
    // Update the user's profile
    await ProfileModel.findOneAndUpdate({
      _id: ObjectId(data.userId.toString()),
    }, {
      lootboxBanner: data.lootboxBanner,
      lootboxDescription: data.lootboxDescription,
      updatedAt: dateTime
    }, { new: true }).collation({
      locale: "en",
      strength: 2,
    })

    return {
      data: {
        message: `The profile was updated successfully.`
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailProfileUser = async (data: IDetailProfileUser) => {
  try {
    // Query the 'ProfileModel' collection in the database.
    const profileData = await ProfileModel.aggregate([
      {
        $match: {
          address: data.address
        }
      },
      {
        // Project the desired fields from the document, or use null if they are missing.
        $project: {
          _id: 0,
          banner: { $ifNull: ["$lootboxBanner", null] },
          image: { $ifNull: ["$image", null] },
          description: { $ifNull: ["$lootboxDescription", null] }
        }
      }
    ]).collation({
      locale: "en",
      strength: 2,
    });

    // Query the 'LootBoxKeyOpenModel' collection in the database.
    const keyOpenData = await LootBoxKeyOpenModel.aggregate([
      {
        $match: {
          address: data.address
        }
      },
      // Perform a lookup to join the 'lootboxrequestids' collection.
      {
        $lookup: {
          from: 'lootboxrequestids',
          localField: '_id',
          foreignField: 'lootBoxKeyOpen',
          as: 'lootboxrequestids'
        }
      },
      {
        // Project the desired fields from the document, or use 0 if they are missing.
        $project: {
          _id: 0,
          totalKey: { $ifNull: ['$amountKey', 0] },
          keyUse: {
            // Calculate the total key use by summing up 'amount' for matching records.
            $sum: {
              $map: {
                input: '$lootboxrequestids',
                as: 'request',
                in: {
                  $cond: [{ $eq: ['$$request.lootBoxKeyOpen', '$_id'] }, '$$request.amount', 0]
                }
              }
            }
          }
        }
      },
      {
        $group: {
          _id: null,
          totalKey: { $sum: '$totalKey' },
          keyUse: { $sum: '$keyUse' }
        }
      }
    ]).collation({
      locale: "en",
      strength: 2,
    });

    // Create a final data object by extracting values from the previous queries.
    const finalData = {
      banner: profileData[0]?.banner ?? null,
      image: profileData[0]?.image ?? null,
      description: profileData[0]?.description ?? null,
      totalKey: keyOpenData[0]?.totalKey ?? 0,
      usedKey: keyOpenData[0]?.keyUse ?? 0,
      remainingKey: (keyOpenData[0]?.totalKey ?? 0) - (keyOpenData[0]?.keyUse ?? 0)
    };

    return {
      data: finalData
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const statusLootboxProject = async (data: IStatusLootboxProject) => {
  try {

    //Find lootBox by lootBoxId
    const foundLootBox = await LootBoxModel.findOne({
      profile: data.userId,
      _id: data.lootBoxId
    }).select({
      _id: 0,
      scStatus: 1,
      boxId: 1
    }).collation({
      locale: "en",
      strength: 2,
    }).lean()
    //If request not owner.
    if (!foundLootBox) {
      throw `You are not an owner.`
    }
    return {
      data: foundLootBox
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const itemRandom = async (data: IItemRandom) => {
  try {
    // Get LootBoxRequest items by requestId and address
    const foundRequest = await LootBoxRequestIdModel.aggregate([
      {
        $match: {
          requestId: data.requestId,
          address: data.address,
        },
      },
      {
        $unwind: "$lootBoxItem",
      },
      {
        $lookup: {
          from: "lootboxitems",
          localField: "lootBoxItem",
          foreignField: "_id",
          as: "lootBoxItemDetails",
        },
      },
      {
        $unwind: "$lootBoxItemDetails",
      },
      {
        $project: {
          _id: 0,
          name: {
            $ifNull: ["$lootBoxItemDetails.name", null],
          },
          address: {
            $ifNull: ["$lootBoxItemDetails.itemAddress", null],
          },
          description: {
            $ifNull: ["$lootBoxItemDetails.description", null],
          },
          image: {
            $ifNull: ["$lootBoxItemDetails.image", null],
          },
          color: {
            $ifNull: ["$lootBoxItemDetails.color", null],
          },
          type: {
            $ifNull: ["$lootBoxItemDetails.type", null],
          },
          probability: {
            $ifNull: ["$lootBoxItemDetails.probability", null],
          },
          createdAt: {
            $ifNull: [{ $toLong: "$lootBoxItemDetails.createdAt" }, null],
          },
        },
      }
    ]).collation({
      locale: "en",
      strength: 2,
    });


    return {
      data: { item: foundRequest.length > 0 ? foundRequest : null }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listLootBoxItem = async (data: IListLootBoxItem) => {
  try {
    const page: number = data.page
    const limit: number = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    //Default sort and sortBy
    const sortField = data.sort || 'probability'
    const sortBy = data.sortBy || 1

    //Generate sort query
    const sort = JSON.parse('{"' + sortField + '":' + sortBy + '}')
    // Get count of LootBox items by lootboxId and group by type and probability
    const count = await LootBoxItemModel.aggregate([
      {
        $match: { lootBox: ObjectId(data.lootboxId.toString()) }
      },
      {
        $project: {
          _id: 0,
          type: '$type',
          probability: '$probability',
          color: '$color',
          name: '$name',
          address: '$itemAddress',
          description: '$description',
          image: '$image'
        }
      },
      {
        $count: "total"
      }
    ]).collation({
      locale: "en",
      strength: 2,
    });

    // Get LootBox items by lootboxId and group by type and probability
    const result = await LootBoxItemModel.aggregate([
      {
        $match: { lootBox: ObjectId(data.lootboxId.toString()) }
      },
      {
        $project: {
          _id: 0,
          type: '$type',
          probability: '$probability',
          color: '$color',
          name: '$name',
          address: '$itemAddress',
          description: '$description',
          image: '$image'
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
    ]).collation({
      locale: "en",
      strength: 2,
    });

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

const listLootBoxUser = async (data: IListLootBoxUser) => {
  try {
    const page: number = data.page
    const limit: number = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }

    let queryName: any = {}
    if (data.nameLootBox) {
      queryName["box.name"] = { '$regex': await prepareQuery(data.nameLootBox), '$options': 'i' }
    }

    // Get count of LootBox items by lootboxId and group by type and probability
    const count = await LootBoxKeyOpenModel.aggregate([
      {
        $match: { address: data.address }
      },
      {
        $lookup: {
          from: 'lootboxes',
          localField: 'lootBox',
          foreignField: '_id',
          as: 'lootBox',
        },
      },
      { "$unwind": { "path": "$lootBox", "preserveNullAndEmptyArrays": true } },
      {
        $project: {
          _id: 0,
          box: {
            name: {
              $ifNull: ["$lootBox.name", null]
            },
          }
        }
      },
      {
        $match: queryName
      },
      {
        $count: "total"
      }
    ]).collation({
      locale: "en",
      strength: 2,
    });

    // Get LootBox items by lootboxId and group by type and probability
    const result = await LootBoxKeyOpenModel.aggregate([
      {
        $match: { address: data.address }
      },
      {
        $lookup: {
          from: 'lootboxes',
          localField: 'lootBox',
          foreignField: '_id',
          as: 'lootBox',
        },
      },
      { "$unwind": { "path": "$lootBox", "preserveNullAndEmptyArrays": true } },
      {
        $lookup: {
          from: 'lootboxrequestids',
          as: 'lootboxrequestids',
          let: { lootBoxKeyOpenId: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$lootBoxKeyOpen', '$$lootBoxKeyOpenId']
                }
              },
            }, {
              $group: {
                _id: "$lootBoxKeyOpen",
                totalAmount: { $sum: "$amount" }
              }
            }
          ],
        },
      },
      { "$unwind": { "path": "$lootboxrequestids", "preserveNullAndEmptyArrays": true } },
      {
        '$addFields': {
          usedKey: {
            $ifNull: ["$lootboxrequestids.totalAmount", 0]
          }
        }
      },
      {
        $project: {
          _id: 0,
          box: {
            lootBoxId: {
              $ifNull: ["$lootBox._id", null]
            },
            boxId: {
              $ifNull: ["$lootBox.boxId", null]
            },
            name: {
              $ifNull: ["$lootBox.name", null]
            },
            description: {
              $ifNull: ["$lootBox.description", null]
            },
            image: {
              $ifNull: ["$lootBox.image", null]
            },
            amountKey: {
              $ifNull: ["$amountKey", null]
            },
            usedKey: {
              $ifNull: ["$usedKey", 0]
            },
            remainingKey: {
              $subtract: ['$amountKey', "$usedKey"]
            },
            category: {
              $ifNull: ["$lootBox.category", null]
            },
            createdAt: {
              $ifNull: [{ $toLong: '$lootBox.createdAt' }, null]
            },
          }
        }
      },
      {
        $match: queryName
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
    ]).collation({
      locale: "en",
      strength: 2,
    });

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

const listLootboxRandomHistory = async (data: IListLootboxRandomHistory) => {
  try {
    // Extract page and limit from the input data, with default values if not provided
    const page: number = data && data.page ? data.page : 0
    const limit: number = data && data.limit ? data.limit : 10

    // Calculate the number of records to skip based on pagination
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const sortBy = data.sortBy ? data.sortBy : 1

    // Initialize startAt and endAt with defaults if not provided
    let startAt = data.startAt ? parseInt(data.startAt) : 0;
    let endAt = data.endAt ? parseInt(data.endAt) : new Date().getTime();

    // Define a query for filtering lootbox history entries by creation date
    const query = {
      "updatedAt": { $gte: new Date(startAt), $lte: new Date(endAt) },
      "isUse": true
    };

    // Query to get the total count of lootbox history entries
    const count = await LootBoxRequestIdModel.aggregate([
      {
        $match: query
      },
      {
        $lookup: {
          from: "lootboxes",
          localField: "lootBox",
          foreignField: "_id",
          as: "lootBox",
        },
      },
      {
        $unwind: "$lootBox",
      },
      {
        $match: {
          'lootBox.profile': data.userId,
        },
      },
      {
        $count: "total"
      }
    ]).collation({
      locale: "en",
      strength: 2,
    });

    // Query to retrieve lootbox history entries with additional item details
    const result = await LootBoxRequestIdModel.aggregate([
      {
        $match: query
      },
      // Unwind the "lootBoxItem" array
      {
        $unwind: "$lootBoxItem",
      },
      // Join with "lootboxitems" collection
      {
        $lookup: {
          from: "lootboxitems",
          localField: "lootBoxItem",
          foreignField: "_id",
          as: "lootBoxItemDetails",
        },
      },
      {
        $unwind: "$lootBoxItemDetails",
      },
      // Group documents based on "lootBox" and aggregate field
      {
        $group: {
          _id: '$_id',
          address: { $last: '$address' },
          requestId: { $last: '$requestId' },
          createdAt: { $last: '$createdAt' },
          updatedAt: { $last: '$updatedAt' },
          lootBoxKeyOpen: { $last: '$lootBoxKeyOpen' },
          lootBox: { $last: '$lootBox' },
          item: {
            $push: {
              name: {
                $ifNull: ["$lootBoxItemDetails.name", null],
              },
              description: {
                $ifNull: ["$lootBoxItemDetails.description", null],
              },
              itemId: {
                $ifNull: ["$lootBoxItemDetails.itemId", null],
              },
              itemAddress: {
                $ifNull: ["$lootBoxItemDetails.itemAddress", null],
              },
              metadata: {
                $ifNull: ["$lootBoxItemDetails.metadata", null],
              },
              image: {
                $ifNull: ["$lootBoxItemDetails.image", null],
              },
              type: {
                $ifNull: ["$lootBoxItemDetails.type", null],
              },
              probability: {
                $ifNull: ["$lootBoxItemDetails.probability", null],
              },
              createdAt: {
                $ifNull: [{ $toLong: "$lootBoxItemDetails.createdAt" }, null],
              },
            },
          },
        },
      },
      // // Add a field "usedKey" representing the usedKey group by lootBoxKeyOpen
      {
        $lookup: {
          from: 'lootboxrequestids',
          as: 'lootboxrequestids',
          let: { lootBoxKeyOpenId: '$lootBoxKeyOpen' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ['$lootBoxKeyOpen', '$$lootBoxKeyOpenId']
                }
              },
            }, {
              $group: {
                _id: "$lootBoxKeyOpen",
                totalAmount: { $sum: "$amount" }
              }
            }
          ],
        },
      },
      { "$unwind": { "path": "$lootboxrequestids", "preserveNullAndEmptyArrays": true } },
      {
        '$addFields': {
          usedKey: {
            $ifNull: ["$lootboxrequestids.totalAmount", 0]
          }
        }
      },
      // Join with "lootboxes" collection
      {
        $lookup: {
          from: "lootboxes",
          localField: "lootBox",
          foreignField: "_id",
          as: "lootBox",
        },
      },
      {
        $unwind: "$lootBox",
      },
      // Filter documents based on "lootBox.profile" matching "data.userId"
      {
        $match: {
          'lootBox.profile': data.userId,
        },
      },
      // Join with "lootboxkeyopens" collection
      {
        $lookup: {
          from: 'lootboxkeyopens',
          localField: 'lootBoxKeyOpen',
          foreignField: '_id',
          as: 'lootboxkeyopen',
        }
      },
      {
        $unwind: {
          path: '$lootboxkeyopen',
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $project: {
          _id: 0,
          address: "$address",
          requestId: "$requestId",
          updatedAt: { $toLong: '$updatedAt' },
          box: {
            _id: '$lootBox._id',
            boxId: '$lootBox.boxId',
            name: '$lootBox.name',
            description: '$lootBox.description',
            image: '$lootBox.image',
            key: {
              amountKey: '$lootboxkeyopen.amountKey',
              useKey: '$usedKey',
              remainingKey: {
                $subtract: ['$lootboxkeyopen.amountKey', '$usedKey']
              }
            }
          },
          item: "$item",
        },
      },
      {
        $sort: { "updatedAt": sortBy }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      }
    ]).collation({
      locale: "en",
      strength: 2,
    });

    // Return the result along with pagination information
    return {
      count: count.length > 0 ? count[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    // Handle any errors
    throw error.message ? error.message : error
  }
}
const detailRandomLootBox = async (data: IDetailRandomLootBox) => {
  try {
    //Find requestId which fulfill
    const foundRequestId: any = await LootBoxRequestIdModel.aggregate([
      {
        $match: {
          requestId: data.requestId,
          isUse: true
        },
      },
      {
        $unwind: "$lootBoxItem",
      },
      {
        $lookup: {
          from: "lootboxitems",
          localField: "lootBoxItem",
          foreignField: "_id",
          as: "lootBoxItemDetails",
        },
      },
      {
        $unwind: "$lootBoxItemDetails",
      },
      {
        $group: {
          _id: '$lootBox',
          requestId: { $last: '$requestId' },
          address: { $last: '$address' },
          lootBoxKeyOpen: { $last: '$lootBoxKeyOpen' },
          item: {
            $push: {
              name: {
                $ifNull: ["$lootBoxItemDetails.name", null],
              },
              description: {
                $ifNull: ["$lootBoxItemDetails.description", null],
              },
              itemId: {
                $ifNull: ["$lootBoxItemDetails.itemId", null],
              },
              itemAddress: {
                $ifNull: ["$lootBoxItemDetails.itemAddress", null],
              },
              metadata: {
                $ifNull: ["$lootBoxItemDetails.metadata", null],
              },
              image: {
                $ifNull: ["$lootBoxItemDetails.image", null],
              },
              type: {
                $ifNull: ["$lootBoxItemDetails.type", null],
              },
              probability: {
                $ifNull: ["$lootBoxItemDetails.probability", null],
              },
              createdAt: {
                $ifNull: [{ $toLong: "$lootBoxItemDetails.createdAt" }, null],
              },
            },
          }
        },
      },
      {
        $lookup: {
          from: "lootboxes",
          localField: "_id",
          foreignField: "_id",
          as: "lootBox",
        },
      },
      {
        $unwind: "$lootBox",
      },
    ]);

    //Return if not found or not fulfill
    if (foundRequestId.length == 0) {
      return {
        data: null
      }
    }
    const resultRequestId = foundRequestId[0]

    // Find total key, used key and remaining key
    const queryList: any = [{
      $match: {
        _id: ObjectId(resultRequestId.lootBoxKeyOpen)
      }
    },
    {
      $lookup: {
        from: 'lootboxrequestids',
        as: 'lootboxrequestid',
        let: { lootBoxKeyOpenId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $eq: ['$lootBoxKeyOpen', '$$lootBoxKeyOpenId']
              }
            },
          }, {
            $group: {
              _id: "$lootBoxKeyOpen",
              totalAmount: { $sum: "$amount" }
            }
          }
        ],
      },
    },
    { "$unwind": { "path": "$lootboxrequestid", "preserveNullAndEmptyArrays": true } },
    {
      '$addFields': {
        usedKey: {
          $ifNull: ["$lootboxrequestid.totalAmount", 0]
        }
      }
    },
    {
      $project: {
        _id: 0,
        amountKey: {
          $ifNull: ["$amountKey", 0]
        },
        usedKey: {
          $ifNull: ["$usedKey", 0]
        },
        remainingKey: {
          $subtract: ['$amountKey', "$usedKey"]
        },
      }
    }]

    const foundOpenKey = await LootBoxKeyOpenModel.aggregate([...queryList]).collation({
      locale: "en",
      strength: 2,
    })
    const openKey = foundOpenKey.length > 0 ? foundOpenKey[0] : {}

    //Make result data
    const result = {
      address: resultRequestId.address,
      requestId: resultRequestId.requestId,
      box: {
        _id: resultRequestId.lootBox._id,
        boxId: resultRequestId.lootBox.boxId,
        name: resultRequestId.lootBox.name,
        description: resultRequestId.lootBox.description,
        image: resultRequestId.lootBox.image,
        key: openKey,
      },
      item: resultRequestId.item
    }


    return {
      data: result
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
export {
  createLootBox,
  listLootboxKeyUser,
  generateKeyOpen,
  listLootboxProject,
  detailLootboxProject,
  listLootboxProjectKey,
  listLootboxUserItem,
  listLootboxProjectItemUser,
  detailLootboxProjectKey,
  detailLootboxProjectItemUser,
  categoryLootbox,
  listTransactionEvent,
  detailBalance,
  updateLootBoxProfile,
  detailProfileUser,
  statusLootboxProject,
  itemRandom,
  listLootBoxItem,
  listLootBoxUser,
  listLootboxRandomHistory,
  detailRandomLootBox
}