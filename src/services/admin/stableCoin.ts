import {
  ICreateStableCoin,
  IUpdateStableCoin,
  IListStableCoin,
  IQueryListStableCoin,
  IDeleteStableCoin,
  IUpdateStatusStableCoin
} from "../../types/stableCoin"
import StableCoinModel from "../../models/stableCoin"
import ChainModel from "../../models/chain"
import { prepareQuery } from "../../helpers/query"
import IcoTempModel from "../../models/icoTemp"
import IcoModel from "../../models/ico"

const createStableCoin = async (data: ICreateStableCoin) => {
  try {
    const chainInfo = await ChainModel.findOne({
      _id: data.chain
    }).lean()
    if (!chainInfo) {
      throw `Chain does not exists.`
    }

    const checkSymbolDup = await StableCoinModel.findOne({
      symbol: { '$regex': await prepareQuery(data.symbol), '$options': 'i' },
      chain: data.chain
    }).lean()
    if (checkSymbolDup) {
      throw `This stablecoin already exists.`
    }

    const dateTime = new Date().getTime()
    const newStableCoin: any = new StableCoinModel({
      chain: data.chain,
      symbol: data.symbol,
      currencyName: data.currencyName,
      isStablecoin: data.isStablecoin,
      addressCoin: data.addressCoin,
      image: data.image,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await newStableCoin.save()

    return {
      data: {
        ...newStableCoin._doc,
        message: 'The stablecoin was created successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateStableCoin = async (data: IUpdateStableCoin) => {
  try {
    const chainInfo = await ChainModel.findOne({
      _id: data.chain
    }).lean()
    if (!chainInfo) {
      throw `Chain does not exists.`
    }

    const checkSymbolDup = await StableCoinModel.findOne({
      symbol: { '$regex': await prepareQuery(data.symbol), '$options': 'i' },
      _id: { $ne: data.stableCoinId },
      chain: data.chain
    }).lean()
    if (checkSymbolDup) {
      throw `This stablecoin already exists.`
    }

    const dateTime = new Date().getTime()
    const updatedData = await StableCoinModel.findOneAndUpdate({
      _id: data.stableCoinId
    }, {
      chain: data.chain,
      symbol: data.symbol,
      currencyName: data.currencyName,
      isStablecoin: data.isStablecoin,
      addressCoin: data.addressCoin,
      image: data.image,
      updatedAt: dateTime,
    }, { new: true })

    return {
      data: {
        ...updatedData._doc,
        message: 'The stablecoin was updated successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listStableCoin = async (data: IListStableCoin) => {
  try {
    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":-1}') : { createdAt: -1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    let query: IQueryListStableCoin = {}
    if (
      data &&
      data.symbol
    ) {
      query.symbol = { '$regex': await prepareQuery(data.symbol), '$options': 'i' }
    }
    if (
      data &&
      data.currencyName
    ) {
      query.currencyName = { '$regex': await prepareQuery(data.currencyName), '$options': 'i' }
    }
    const count: number = await StableCoinModel.countDocuments(query)
    const result = await StableCoinModel.aggregate(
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
            symbol: 1,
            currencyName: 1,
            isStablecoin: 1,
            addressCoin: 1,
            image: 1,
            chainName: "$chain.name",
            chain: "$chain._id",
            chainId: "$chain.chainId",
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

const deleteStableCoin = async (data: IDeleteStableCoin) => {
  try {
    await StableCoinModel.deleteOne({ _id: data.stableCoinId })

    return {
      data: {
        message: `The stablecoin was deleted successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const addStableCoin = async () => {
  try {

    const stableCoinList = await IcoTempModel.distinct("symbolStableCoin")
    for (let i = 0; i < stableCoinList.length; i++) {
      const foundStableCoin = await StableCoinModel.findOne({
        symbol: { $regex: new RegExp(`^${stableCoinList[i]}$`), $options: 'i' }
      })
      if (foundStableCoin) {
        await IcoTempModel.updateMany({
          symbolStableCoin: stableCoinList[i]
        }, {
          $set: {
            stableCoin: foundStableCoin._id
          }
        })
        await IcoModel.updateMany({
          symbolStableCoin: stableCoinList[i]
        }, {
          $set: {
            stableCoin: foundStableCoin._id
          }
        })
      }
    }
    return {
      data: {
        message: `The stablecoin was added to Ico successfully.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateStatusStableCoin = async (data: IUpdateStatusStableCoin) => {
  try {

    const dateTime = new Date().getTime()
    const updatedData = await StableCoinModel.findOneAndUpdate({
      _id: data.stablecoin
    }, {
      isActive: data.status,
      updatedAt: dateTime
    }, { new: true })
    if (!updatedData) {
      throw `Data not found!. Please try again.`
    }
    return {
      data: {
        _id: updatedData._id,
        isActive: updatedData.isActive,
        message: 'Update stablecoin to inactive successfully.',
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createStableCoin,
  updateStableCoin,
  listStableCoin,
  deleteStableCoin,
  addStableCoin,
  updateStatusStableCoin
}