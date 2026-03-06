import BlogProjectModel from "../../models/blogProject"
import ProfileModel from "../../models/profile"
import {
  ICreateBlogProject,
  IUpdateBlogProject,
  IDeleteBlogProject,
  IBlogProjectList,
  IQueryListBlogProject
} from "../../types/blogProject"
import {
  setBlogProjectList
} from "../../utils/blogProject"
import {
  checkTags,
} from "../../utils/project/projectTemp"

const createBlogProject = async (data: ICreateBlogProject) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (profileData) {
      if (!await checkTags(data.tags)) {
        throw `Tags is wrong`
      }
      const newBlogProject: any = new BlogProjectModel({
        title: data.title,
        detail: data.detail,
        tags: data.tags,
        index: data.index,
        imageUrl: data.imageUrl,
        createdAt: dateTime,
        updatedAt: dateTime,
      })
      await newBlogProject.save()

      return {
        data: {
          _id: newBlogProject._id,
          title: newBlogProject.title,
          detail: newBlogProject.detail,
          tags: newBlogProject.tags,
          index: newBlogProject.index,
          imageUrl: newBlogProject.imageUrl,
        }
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateBlogProject = async (data: IUpdateBlogProject) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (profileData) {
      if (!await checkTags(data.tags)) {
        throw `Tags is wrong`
      }
      const checkBlogProject = await BlogProjectModel.findOne({
        _id: data.blogProjectId,
      })
      if (checkBlogProject) {
        const resultUpdate: any = await BlogProjectModel.findOneAndUpdate({
          _id: data.blogProjectId
        }, {
          title: data.title,
          detail: data.detail,
          tags: data.tags,
          active: data.active,
          index: data.index,
          imageUrl: data.imageUrl,
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })

        return {
          data: {
            _id: resultUpdate._id,
            title: resultUpdate.title,
            detail: resultUpdate.detail,
            tags: resultUpdate.tags,
            active: data.active,
            index: resultUpdate.index,
            imageUrl: resultUpdate.imageUrl,
          }
        }
      } else {
        throw `Blog Project is not found`
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteBlogProject = async (data: IDeleteBlogProject) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (profileData) {

      const checkBlogProject = await BlogProjectModel.findOne({
        _id: data.blogProjectId
      })
      if (checkBlogProject) {
        await BlogProjectModel.deleteOne({
          _id: data.blogProjectId
        })
        return {
          data: {
            _id: checkBlogProject._id,
            title: checkBlogProject.title,
            detail: checkBlogProject.detail,
            tags: checkBlogProject.tags,
            index: checkBlogProject.index,
            imageUrl: checkBlogProject.imageUrl,
          }
        }

      } else {
        throw `Blog Project is not found`
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listBlogProject = async (data: IBlogProjectList) => {
  try {
    let query: IQueryListBlogProject = {}
    let page = 0
    const sort = JSON.parse('{"' + data.sort + '":-1}')

    // if (data.address != "") {
    //   const profileData = await ProfileModel.findOne({ address: data.address })
    //   if (!profileData) {
    //     throw `User with public address is not found`
    //   }
    // }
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


const detailBlogProject = async (id: string, address: string) => {
  try {
    const profileData = await ProfileModel.findOne({ address: address })
    const blogProject = await BlogProjectModel.findOne({
      _id: id
    })
    if (profileData) {
      if (!blogProject) {
        throw `Blog Project is not found`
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
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createBlogProject,
  updateBlogProject,
  deleteBlogProject,
  listBlogProject,
  detailBlogProject
}