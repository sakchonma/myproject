import {
  ITransactionList,
} from "../types/transactionToken"
import transactionTokenModel from '../models/transactionToken'
import ChainModel from '../models/chain'
import {
  ONCHAIN
} from "../consts/tokenHolder"
import ProjectModel from "../models/project"
import { checkPackageCanBeDone } from "../helpers/package"
import { checkProjectAndProjectTemp } from "../helpers/analysis"
import { setTransactionToken } from "../utils/transactionToken"

const listTransactionToken = async (data: ITransactionList) => {
  try {
    const projectData = await checkProjectAndProjectTemp({
      projectId: data.projectId,
      projectTempId: data.projectTempId
    })

    let chainId = null
    if (projectData.projectInfo.onChainId) {
      chainId = projectData.projectInfo.onChainId.chainId
    } else {
      const foundChainId = await ChainModel.findOne({
        name: { $regex: new RegExp(`^${projectData.projectInfo.onChain}$`), $options: 'i' }
      }).select({
        chainId: 1
      }).lean()
      if (foundChainId) {
        chainId = foundChainId.chainId
      }
    }
    if (!chainId) {
      return {
        data: []
      }
    }

    const dateNow = new Date().setHours(0, 0, 0, 0)
    const endDate = (new Date(dateNow).getTime()) + (24 * 60 * 60 * 1000)
    const startDate = endDate - ((+data.day + 1) * 24 * 60 * 60 * 1000)
    const result = await transactionTokenModel.aggregate([
      // {
      //   "$addFields": {
      //     "date": {
      //       "$dateFromString": { "dateString": "$datetime", "format": "%Y-%m-%d" }
      //     }
      //   }
      // },
      {
        "$match": {
          // "date": {
          //   "$gte": new Date(+startDate)
          // },
          "chainId": chainId.toString(),
          "token": projectData.projectInfo.addressToken
        }
      }, {
        "$sort": {
          "date": -1
        }
      }, {
        "$project": {
          "countTransaction": "$countTransaction",
          "datetime": "$datetime",
          "project": "$project",
        }
      }
    ])
    return {
      data: await setTransactionToken(result)
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listTransactionToken,
}