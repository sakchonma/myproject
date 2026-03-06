import {
  ICreateChainList,
  IUpdateChainList,
  IListChainList,
  IQueryListChainList,
  IDeleteChainList,
  IGetChainList
} from "../../types/chainList"
import ChainListModel from "../../models/chainList"
import ChainModel from "../../models/chain"
import { prepareQuery } from "../../helpers/query"

const createChainList = async (data: ICreateChainList) => {
  try {
    // Check networkName dupplicate
    const checkNameDup = await ChainListModel.findOne({
      networkName: { '$regex': new RegExp(`^${await prepareQuery(data.networkName)}$`), '$options': 'i' }
    }).select({ _id: 1 }).lean()

    if (checkNameDup) {
      throw `networkName is already exists.`
    }

    // Check chain is exists
    const chainInfo = await ChainModel.findOne({
      _id: data.chain
    }).select({ _id: 1 }).lean()
    if (!chainInfo) {
      throw `Chain does not exists.`
    }

    // Create Model then save to db
    const dateTime = new Date().getTime()
    const newChainList: any = new ChainListModel({
      networkName: data.networkName,
      rpcUrl: data.rpcUrl,
      currencySymbol: data.currencySymbol,
      blockExplorerUrl: data.blockExplorerUrl,
      chain: data.chain,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newChainList.save()

    return {
      data: {
        ...newChainList._doc,
        message: 'The chain list was created successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getChainList = async (data: IGetChainList) => {
  try {

    // Query by chainId in ChainListModel
    const chainListInfo = await ChainListModel.aggregate(
      [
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
          $match: {
            'chain.chainId': parseInt(data.chainId),
          }
        },
        {
          $project:
          {
            _id: 1,
            networkName: 1,
            rpcUrl: 1,
            currencySymbol: 1,
            blockExplorerUrl: 1,
            chainId: "$chain.chainId",
            chain: "$chain._id",
            chainName: "$chain.name",
            createdAt: { $toLong: "$updatedAt" },
            updatedAt: { $toLong: "$updatedAt" }
          }
        }, {
          $sample: { size: 1 }
        }
      ]
    )

    return {
      data: chainListInfo[0] ? chainListInfo[0] : {}
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateChainList = async (data: IUpdateChainList) => {
  try {
    // Check networkName dupplicate
    const checkNameDup = await ChainListModel.findOne({
      networkName: { '$regex': new RegExp(`^${await prepareQuery(data.networkName)}$`), '$options': 'i' },
      _id: { $ne: data.chainListId }
    }).select({ _id: 1 }).lean()
    if (checkNameDup) {
      throw `networkName is already exists.`
    }

    // Check chain is exists
    const chainInfo = await ChainModel.findOne({
      _id: data.chain
    }).select({ _id: 1 }).lean()
    if (!chainInfo) {
      throw `Chain does not exists.`
    }

    // Update ChainListModel in db
    const dateTime = new Date().getTime()
    const updatedData = await ChainListModel.findOneAndUpdate({
      _id: data.chainListId
    }, {
      networkName: data.networkName,
      rpcUrl: data.rpcUrl,
      currencySymbol: data.currencySymbol,
      blockExplorerUrl: data.blockExplorerUrl,
      chain: data.chain,
      updatedAt: dateTime,
    }, { new: true })

    return {
      data: {
        ...updatedData._doc,
        message: 'The chain list was updated successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listChainList = async (data: IListChainList) => {
  try {
    // Declare variable for query
    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Filter networkName
    let query: IQueryListChainList = {}
    if (
      data &&
      data.networkName
    ) {
      query.networkName = { '$regex': await prepareQuery(data.networkName), '$options': 'i' }
    }

    // Query list of chain in ChainListModel
    const result = await ChainListModel.aggregate(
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
          $sort: sort
        },
        {
          $project: {
            _id: 1,
            networkName: 1,
            rpcUrl: 1,
            currencySymbol: 1,
            blockExplorerUrl: 1,
            chainId: "$chain.chainId",
            chain: {
              id: "$chain._id",
              name: "$chain.name",
              image: "$chain.image"
            },
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
          }
        },
        {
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
        }
      ])

    return {
      count: result.length > 0 ? result[0].total : 0,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result[0].result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteChainList = async (data: IDeleteChainList) => {
  try {
    await ChainListModel.deleteOne({ _id: data.chainListId })

    return {
      data: {
        message: `The chain list was deleted chain list id ${data.chainListId} successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createChainList,
  updateChainList,
  listChainList,
  deleteChainList,
  getChainList
}