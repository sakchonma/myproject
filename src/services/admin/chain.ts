import {
  ICreateChain,
  IListChain,
  IQueryListChain,
  IActiveChain
} from "../../types/chain"
import { prepareQuery } from "../../helpers/query"
import ChainModel from "../../models/chain"
import ProfileModel from "../../models/profile"

const createChain = async (data: ICreateChain) => {
  try {

    // Check name duplicate
    const checkNameDup = await ChainModel.findOne({
      name: { '$regex': await prepareQuery(data.name), '$options': 'i' }
    })
      .select({ _id: 1 })
      .lean()

    if (checkNameDup) {
      throw `Chain name is already exists.`
    }
    // Check chain address dupplicate
    const checkChainIdDup = await ChainModel.findOne({
      chainId: data.chainId
    }).select({ _id: 1 }).lean()
    if (checkChainIdDup) {
      throw `Chain id already exists.`
    }

    // Save chain to DB
    const dateTime = new Date().getTime()
    const saveChain = new ChainModel({
      chainId: data.chainId,
      image: data.image,
      name: data.name,
      active: true,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await saveChain.save()

    return {
      data: {
        id: saveChain._id,
        name: data.name,
        chainId: data.chainId,
        image: data.image,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listChain = async (data: IListChain) => {
  try {
    let query: IQueryListChain = {}
    const page = data.page ? data.page : 0;
    const sort = JSON.parse('{"' + data.sort + '":-1}')
    if (
      data &&
      data.name
    ) {
      query.name = { '$regex': await prepareQuery(data.name), '$options': 'i' }
    }

    const limit = data.limit ? data.limit : 10;
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await ChainModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    const result = await ChainModel
      .find(query)
      .select({
        _id: 1,
        chainId: 1,
        image: 1,
        name: 1,
        active: 1,
        createdAt: { $toLong: "$createdAt" },
        updatedAt: { $toLong: "$updatedAt" },
      })
      .sort(sort)
      .limit(limit)
      .skip(skip)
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

const setActiveChain = async (data: IActiveChain) => {
  try {
    const checkChain = await ChainModel.findOne({ _id: data.chainId })
    if (!checkChain) {
      throw `Chain is not found`
    }
    const dateTime = new Date().getTime()

    const updateChain = await ChainModel.findOneAndUpdate({
      _id: data.chainId
    }, {
      active: data.active,
      updatedAt: dateTime
    }, {
      new: true
    })

    return {
      data: {
        _id: updateChain._id,
        name: updateChain.name,
        active: updateChain.active
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createChain,
  listChain,
  setActiveChain
}