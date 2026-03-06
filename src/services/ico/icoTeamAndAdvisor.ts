import {
  IIcoTeamAndAdvisorList,
  IQueryIcoList,
} from "../../types/icoTemAndAdvisor"
import IcoTeamAndAdvisorModel from "../../models/icoTeamAndAdvisor"

const listIcoTeamAndAdvisor = async (data: IIcoTeamAndAdvisorList) => {
  try {
    let query: IQueryIcoList = {}
    let page = 0
    let sort = data.sort ? data.sort : 'index'

    if (
      data &&
      data.icoId
    ) {
      query.ico = data.icoId
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await IcoTeamAndAdvisorModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await IcoTeamAndAdvisorModel
      .find(query)
      .select({
        _id: 1,
        profile: 1,
        ico: 1,
        icoTeamAndAdvisor: 1,
        index: 1,
        name: 1,
        profileImg: 1,
        position: 1,
        contacts: 1
      })
      .skip(skip)
      .limit(limit)
      .sort(sort)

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

export {
  listIcoTeamAndAdvisor,
}