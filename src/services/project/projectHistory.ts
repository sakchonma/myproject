import {
  HISTORY_CONFIG
} from "../../consts/project"
import historyProjectModel from "../../models/projectHistory"
import ProfileModel from "../../models/profile"
import {
  IHistoryProjectList,
  IQueryTemp
} from "../../types/projectTemp"
import {
  setHistoryProject,
} from "../../utils/project/project"

const listHistoryProject = async (data: IHistoryProjectList) => {
  try {
    // Declare variable for query (page,sort)
    let query: IQueryTemp = {}
    const page = data.page ? data.page : 0;
    const sort = { "createdAt": -1 }

    // Check profile exist
    const profileData = await ProfileModel.findOne({ address: data.address })
    if (!profileData) {
      throw `User with public address is not found`
    }

    // Set condition for query
    if (
      profileData
    ) {
      query.profile = profileData._id
    }
    if (
      data &&
      data.projectTempId
    ) {
      query.projectTemp = data.projectTempId
    }

    // Declare variable for query (limit,skip)
    const limit = data.limit ? data.limit : HISTORY_CONFIG.PAGE_LIMIT
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Query from historyProjectModel and populate related table
    const result = await historyProjectModel
      .find(query)
      .populate({
        path: 'tempPartner',
        select: '_id name'
      })
      .populate({
        path: 'tempRoadmap',
        select: '_id title'
      })
      .populate({
        path: 'tempArticle',
        select: '_id title'
      })
      .populate({
        path: 'banner',
        select: '_id title'
      })
      .populate({
        path: 'projectTemp',
        select: '_id name'
      })
      .sort(sort)
      .skip(skip)
      .limit(limit)

    // Set data format in setHistoryProject for return
    return {
      count: result.length,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setHistoryProject(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listHistoryProject
}