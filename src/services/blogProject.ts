import BlogProjectModel from "../models/blogProject"
import ProfileModel from "../models/profile"
import {
  IBlogProjectList,
  IQueryListBlogProject
} from "../types/blogProject"
import {
  ROADMAP_CONFIG
} from "../consts/project"
import {
  setBlogProjectList
} from "../utils/blogProject"

const listBlogProject = async (data: IBlogProjectList) => {
  try {
    let query: IQueryListBlogProject = {}
    query.active = true;
    let page = 0
    const sort = JSON.parse('{"' + data.sort + '":-1}')
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await BlogProjectModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await BlogProjectModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setBlogProjectList(result) : [],
    }
  } catch (error: any) {

    throw error.message ? error.message : error
  }
}

const detailBlogProject = async (id: string) => {
  try {
    const blogProject = await BlogProjectModel.findOne({
      _id: id
    })

    if (!blogProject) {
      throw `BlogProject is not found`
    }
    return {
      data: {
        _id: blogProject._id,
        title: blogProject.title,
        detail: blogProject.detail,
        tags: blogProject.tags,
        index: blogProject.index,
        imageUrl: blogProject.imageUrl,
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listBlogProject,
  detailBlogProject
}