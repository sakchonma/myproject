import {
  IHolderList,
} from "../types/tokenHolder"
import {
  ONCHAIN
} from "../consts/tokenHolder"
import {
  getTokenHolderRedis,
  getTokenHolderWhalesAndInvestorsRedis
} from "../helpers/tokenHolder"
import ProjectModel from "../models/project"
import ChainModel from "../models/chain"
import { checkPackageCanBeDone } from "../helpers/package";

const listTokenHolder = async (data: IHolderList) => {
  try {
    const projectData = await ProjectModel.findOne({
      _id: data.projectId
    }).populate({
      path: 'onChainId',
      select: 'chainId'
    }).select({
      onChainId: 1,
      onChain: 1,
      addressToken: 1
    }).lean()
    if (!projectData) {
      throw `Project is not found`
    }

    let chainId = null
    if (projectData.onChainId) {
      chainId = projectData.onChainId.chainId
    } else {
      const foundChainId = await ChainModel.findOne({
        name: { $regex: new RegExp(`^${projectData.onChain}$`), $options: 'i' }
      }).select({
        chainId: 1
      }).lean()
      if (foundChainId) {
        chainId = foundChainId.chainId
      }
    }
    if (!chainId) {
      throw `Chain is not found`
    }
    let page = 0
    if (
      data.page > 0
    ) {
      page = data.page - 1
    }
    const result = await getTokenHolderRedis(chainId, projectData.addressToken, page, data.limit)
    return {
      current: page <= 1 ? 1 : page,
      limit: data.limit,
      data: result.holders,
      has_more: result.has_more,
    }
  } catch (error: any) {

    throw error.message ? error.message : error
  }
}

const listHolderWhales = async (data: IHolderList) => {
  try {
    const projectData = await ProjectModel.findOne({
      _id: data.projectId
    }).populate({
      path: 'onChainId',
      select: 'chainId'
    }).select({
      onChainId: 1,
      onChain: 1,
      addressToken: 1
    })
    if (!projectData) {
      throw `Project is not found`
    }

    let chainId = null
    if (projectData.onChainId) {
      chainId = projectData.onChainId.chainId
    } else {
      const foundChainId = await ChainModel.findOne({
        name: { $regex: new RegExp(`^${projectData.onChain}$`), $options: 'i' }
      }).select({
        chainId: 1
      }).lean()
      if (foundChainId) {
        chainId = foundChainId.chainId
      }
    }
    if (!chainId) {
      throw `Chain is not found`
    }
    const result: any = await getTokenHolderWhalesAndInvestorsRedis(chainId, projectData.addressToken, 0, 1000)
    return {
      whales: result.countPercentWhales,
      investor: result.countPercentInvestor,
      other: result.countPercentDetail,
    }
  } catch (error: any) {

    throw error.message ? error.message : error
  }
}



export {
  listTokenHolder,
  listHolderWhales,
}