import {
  IListChain,
  IListCurrency,
  IQueryListChain,
  IListChainByFeature,
  IListCurrencyByChain,
  IListCurrencyByFeatureAndChain
} from "../types/chain"
import {
  ALL_FEATURE
} from "../consts/chain"
import {
  FEATURE,
  FEATURES
} from "../consts/feature"
import FeatureModel from "../models/feature"
import ChainModel from "../models/chain"
import StableCoinModel from "../models/stableCoin"
import { prepareQuery } from "../helpers/query"
import ProjectTempModel from "../models/projectTemp"
import ProjectModel from "../models/project"
import IcoTempModel from "../models/icoTemp"
import IcoModel from "../models/ico"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listChain = async (data: IListChain) => {
  try {
    // Declare variable for query
    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Filter name
    let query: IQueryListChain = {}
    query.active = true
    if (
      data &&
      data.name
    ) {
      query.name = { '$regex': await prepareQuery(data.name), '$options': 'i' }
    }

    const count: number = await ChainModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    // Query list of chain in ChainModel
    const result = await ChainModel.aggregate(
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
          $project: {
            _id: 1,
            chainId: 1,
            image: 1,
            name: 1,
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
          }
        },
      ]
    )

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

const addOnChainId = async (data: any) => {
  try {
    let result = []
    let model = null
    switch (data.tableName) {
      case "projecttemps":
        model = ProjectTempModel
        result = await ProjectTempModel.find({}).select({ _id: 1, onChain: 1, onChainId: 1 })
        break;
      case "projects":
        model = ProjectModel
        result = await ProjectModel.find({}).select({ _id: 1, onChain: 1, onChainId: 1 })
        break;
      case "icotemps":
        model = IcoTempModel
        result = await IcoTempModel.find({}).select({ _id: 1, onChain: 1, onChainId: 1 })
        break;
      case "icos":
        model = IcoModel
        result = await IcoModel.find({}).select({ _id: 1, onChain: 1, onChainId: 1 })
        break;
      default:
        throw `tableName not found`
    }

    const chainData = await ChainModel.find({}).select({ name: 1 }).lean()
    for (let i = 0; i < result.length; i++) {
      for (let j = 0; j < chainData.length; j++) {
        let onChainId = ''
        let check = true
        if (result[i].onChain.toLowerCase() == chainData[j].name.toLowerCase()) {
          onChainId = chainData[j]._id
        } else {
          check = false
        }

        if (check) {
          await model.updateOne(
            { _id: result[i]._id },
            { onChainId: onChainId },
            { new: true }
          )
        }
      }
    }
    return {
      data: {
        result
      }
    }
  } catch (err) {
    throw err
  }
}

const listCurrency = async (data: IListCurrency) => {
  try {
    const query: any = [{
      $match: {
        isActive: true
      }
    },
    {
      "$lookup":
      {
        "from": "features",
        "localField": "feature",
        "foreignField": "_id",
        "as": "feature"
      }
    },
    { "$unwind": { "path": "$feature", "preserveNullAndEmptyArrays": true } },
    ]
    if (data.feature !== ALL_FEATURE) {
      query.push({
        $match: {
          "feature.name": { '$regex': new RegExp(`^${await prepareQuery(data.feature)}$`), '$options': 'i' }
        }
      })
    }

    const result = await StableCoinModel.aggregate(
      [
        ...query,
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
          $project: {
            _id: 1,
            symbol: 1,
            currencyName: 1,
            isStablecoin: 1,
            addressCoin: 1,
            image: 1,
            feature: {
              _id: "$feature._id",
              name: "$feature.name",
              createdAt: { $toLong: "$feature.createdAt" }
            },
            chainName: "$chain.name",
            chain: "$chain._id",
            chainId: "$chain.chainId",
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
          }
        }
      ]
    )

    return {
      data: result,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listChainByFeature = async (data: IListChainByFeature) => {
  try {
    const query: any = [
      {
        "$lookup":
        {
          "from": "features",
          "localField": "feature",
          "foreignField": "_id",
          "as": "feature"
        }
      },
      { "$unwind": { "path": "$feature", "preserveNullAndEmptyArrays": true } },
    ]
    if (data.feature !== ALL_FEATURE) {
      query.push({
        $match: {
          "feature.name": { '$regex': new RegExp(`^${await prepareQuery(data.feature)}$`), '$options': 'i' }
        }
      })
    }

    const result = await StableCoinModel.aggregate(
      [
        ...query,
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
          $project: {
            _id: "$chain._id",
            image: "$chain.image",
            chainId: "$chain.chainId",
            name: "$chain.name"
          }
        },
        {
          $group: {
            _id: "$_id",
            image: { $first: "$image" },
            chainId: { $first: "$chainId" },
            name: { $first: "$name" }
          }
        },
        {
          $sort: {
            chainId: 1
          }
        }
      ]
    )

    return {
      data: result,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listCurrencyByChain = async (data: IListCurrencyByChain) => {
  try {
    const feature = await FeatureModel.findOne({ name: FEATURE[0] }).select({ _id: 1 }).lean()
    const dataChainIds = data.chain.map(chainId => ObjectId(chainId));
    const dataStableCoin = await StableCoinModel.aggregate([
      {
        $match: {
          chain: { $in: dataChainIds },
          feature: feature._id
        }
      },
      {
        $group: {
          _id: "$symbol",
          currencyName: { $first: "$currencyName" },
          image: { $first: "$image" },
          createdAt: { $first: "$createdAt" }
        }
      },
      {
        $sort: {
          createdAt: -1
        }
      },
      {
        $project: {
          _id: 0,
          symbol: "$_id",
          currencyName: 1,
          image: 1
        }
      }
    ]);

    return {
      data: dataStableCoin
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listCurrencyByFeatureAndChain = async (data: IListCurrencyByFeatureAndChain) => {
  try {

    //Find chain
    const foundChain = await ChainModel.findOne({ _id: data.chainId }).select({ _id: 1 }).lean()
    if (!foundChain) {
      throw 'The chain is not found.'
    }

    //Find feature
    const foundFeature = await FeatureModel.findOne({
      name: {
        '$regex': new RegExp(`^${await prepareQuery(data.featureName)}$`), '$options': 'i'
      }
    }).select({ _id: 1 }).lean()
    if (!foundFeature) {
      throw 'The feature is not found.'
    }

    const query = []
    if (data.featureName == FEATURES.GACHAPON) {
      query.push({
        "$lookup":
        {
          "from": "fees",
          "localField": "_id",
          "foreignField": "token",
          "pipeline": [
            { "$match": { isActive: true } }
          ],
          "as": "fee"
        }
      },
        { "$unwind": { "path": "$fee" } })
    } else if (data.featureName == FEATURES.MARKETPLACE || data.featureName == FEATURES.LENDING) {
      query.push({
        "$lookup":
        {
          "from": "servicecharges",
          "localField": "_id",
          "foreignField": "token",
          "pipeline": [
            { "$match": { isActive: true } }
          ],
          "as": "servicecharge"
        }
      },
        { "$unwind": { "path": "$servicecharge" } }
      )
    }

    // Query currency by chainId and featureName
    const result = await StableCoinModel.aggregate(
      [
        {
          $match: {
            isActive: true,
            chain: ObjectId(data.chainId),
            feature: ObjectId(foundFeature._id)
          }
        },
        {
          "$lookup":
          {
            "from": "features",
            "localField": "feature",
            "foreignField": "_id",
            "as": "feature"
          }
        },
        { "$unwind": { "path": "$feature", "preserveNullAndEmptyArrays": true } },
        ...query,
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
          $project: {
            _id: 1,
            symbol: 1,
            currencyName: 1,
            isStablecoin: 1,
            image: 1,
            addressCoin: 1,
            chainName: "$chain.name",
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
          }
        }
      ]
    )

    return {
      data: result,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listChain,
  addOnChainId,
  listCurrency,
  listChainByFeature,
  listCurrencyByChain,
  listCurrencyByFeatureAndChain
}
