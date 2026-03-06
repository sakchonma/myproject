import {
  ICreatTag, IDeleteTag,
  IGetDataTag,
  IQueryGetDataTag,
  IUpdateTag
} from "../../types/tags"
import TagModel from "../../models/tag"
import ProfileModel from "../../models/profile"
import {setTagData} from "../../utils/tags"

const createTag = async (data: ICreatTag) => {
  try {
    const profileData = await ProfileModel.findOne({
      address: data.address
    })
    if (!profileData) {
      throw `User with public address is not found`
    }

    // find name form req
    const tagsInfo = await TagModel.find({
      name: {$regex: data.name, $options: 'i'}
    }).lean()
    const findName = tagsInfo.find(item => {
      return item.name === data.name
    })
    // check name duplicate
    if (findName) {
      throw `Name tag is duplicate.`
    }
    const dateTime = new Date().getTime()
    // Set data tag and save
    const saveTag = new TagModel({
      name: data.name,
      profile: profileData._id,
      active: true,
      createdAt: dateTime,
      updatedAt: dateTime,
    })
    await saveTag.save()
    return {
      data: {
        id: saveTag._id,
        name: data.name,
        active: true,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateTag = async (data: IUpdateTag) => {
  try {
    // find name form req
    const checkNameTags = await TagModel.find({
      _id: {$ne: data.tag},
      name: {$regex: data.name, $options: 'i'}
    }).lean()
    const findName = checkNameTags.find(item => {
      return item.name === data.name
    })
    // check name duplicate
    if (findName) {
      throw `Name tag is duplicate.`
    }

    const dateTime = new Date().getTime()
    const resultUpdate: any = await TagModel.findOneAndUpdate({
      _id: data.tag
    }, {
      name: data.name,
      active: data.active,
      updatedAt: dateTime,
    }, {
      returnOriginal: false
    }).lean()

    return {
      data: {
        id: resultUpdate._id,
        name: resultUpdate.name,
        active: resultUpdate.active,
        updatedAt: resultUpdate.updatedAt.getTime()
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getListDataTag = async (data: IGetDataTag) => {
  try {
    const sort = JSON.parse('{"' + data.sort + '":-1}')
    let query: IQueryGetDataTag = {}
    let page = 0
    if (data) {
      if (data.page) page = data.page
      if (data.active != null) query.active = data.active
      if (data.name) query.name = {$regex: data.name, $options: 'i'}
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await TagModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }

    const result = await TagModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .lean()

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setTagData(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteTag = async (data: IDeleteTag) => {
  try {
    const findTag = await TagModel.findById(data.tag).lean()
    if (!findTag) {
      throw `This ID tag doesn't exist.`
    }
    await TagModel.deleteOne({_id: data.tag})
    return {
      data: {
        id: findTag._id,
        name: findTag.name,
        active: findTag.active
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createTag,
  updateTag,
  getListDataTag,
  deleteTag
}