import {
  IGetChainList,
  IListChainList,
  IQueryListChainList
} from "../types/chainList"
import ChainListModel from "../models/chainList"
import { prepareQuery } from "../helpers/query"

const getChainListDetail = async (data: IGetChainList) => {
  try {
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
          $skip: skip
        },
        {
          $limit: limit
        },
        {
          $project: {
            _id: 1,
            networkName: 1,
            rpcUrl: 1,
            currencySymbol: 1,
            blockExplorerUrl: 1,
            chainId: "$chain.chainId",
            chain: "$chain._id",
            chainName: "$chain.name",
            createdAt: { $toLong: "$createdAt" },
            updatedAt: { $toLong: "$updatedAt" },
          }
        },
      ]
    )

    return {
      count: result.length,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  getChainListDetail,
  listChainList
}
