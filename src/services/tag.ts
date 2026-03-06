import TagModel from "../models/tag"
import {
  IGetTagActive,
  ILitTopTagBlog,
  IQueryGetTagActive
} from "../types/tags"
import BlogModel from "../models/blog"

const getTagActive = async (data: IGetTagActive) => {
  try {
    let query: IQueryGetTagActive = {}
    if (data && data.name) {
      query.name = {$regex: data.name, $options: 'i'}
      query.active = true
    } else {
      query.active = true
    }

    let sort = data.sort ? data.sort : 'name'
    const tagInfo = await TagModel.find(query)
      .sort(sort)
      .select({
        _id: 1,
        name: 1,
        active: 1
      })
      .lean()
    return {
      data: tagInfo ? tagInfo : []
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const litTopTagBlog = async (data: ILitTopTagBlog) => {
  try {
    const totalTopTag = await BlogModel.aggregate(
      [
        {
          $match: {
            active: true,
          }
        },
        {
          "$unwind": "$tag"
        },
        {
          $group:
            {
              _id: "$tag",
              total: {$sum: 1}
            }
        },
        {
          "$lookup":
            {
              "from": "tags",
              "localField": "_id",
              "foreignField": "_id",
              "as": "tag"
            }
        },
        {
          "$unwind": "$tag"
        },
        {
          $match: {
            'tag.active': true
          }
        },
        {
          "$sort": {
            "total": -1
          }
        }, {
        "$project": {
          "_id": 1,
          "total": 1,
          "tag": "$tag.name",
        }
      }
      ]
    ).limit(data.limit)
    return {
      limit: data.limit,
      data: totalTopTag
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  getTagActive,
  litTopTagBlog
}