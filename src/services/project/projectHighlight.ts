
import HighlightModel from "../../models/projectHighlight"
import {
  IHighlightList
} from "../../types/project"
import {
  setProjectHighlight
} from "../../utils/project/projectHighlight"

const listHighlight = async (data: IHighlightList) => {
  try {
    // Declare variable for query
    const page = data.page ? data.page : 0;
    const sort = data.sort ? JSON.parse('{"' + data.sort + '":1}') : { "index": 1 }
    const limit = data.limit ? data.limit : 10
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    // Find Highlighted project in HighlightModel
    const result = await HighlightModel
      .find({})
      .populate({
        path: 'project',
      })
      .sort(sort)
      .skip(skip)
      .limit(limit)

    // Set data format in setProjectHighlight for return
    const resProjectData = await setProjectHighlight(result)
    return {
      count: resProjectData.length,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? resProjectData : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listHighlight
}