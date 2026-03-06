import {
  SORTLISTTYPE,
  SOCIALTYPE
} from "../../consts/blog"
import BlogModel from "../../models/blog"
import { STATUSTRANSFER } from "../../consts/blogtransfer"
import { redisClient, promisify } from "../../helpers/redisClient"

export const checkSortList = async (sortList: String) => {
  if (!sortList) {
    return true
  }
  let indexsortList = 0
  if (sortList) {
    indexsortList = SORTLISTTYPE.findIndex((sortFind: any) => {
      return sortFind.toString() === sortList.toString()
    })
    if (indexsortList < 0) {
      return false
    }
  }
  return true
}

export const checkBlogSocial = async (social: String) => {
  if (!social) {
    return true
  }

  let indexSocial = SOCIALTYPE.findIndex((socialFind: any) => {
    return socialFind === social
  })
  if (indexSocial < 0) {
    return false
  }
  return true
}

export const getListBlogRadis = async (
  nameRadis: string,
  profileIdForQuery?: any,
  query?: any,
) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisResult = await getAsync(nameRadis)
    if (redisResult === null) {

      const response = await getListBlog(profileIdForQuery, query)
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(nameRadis, 120, JSON.stringify(response))

        return response;
      } else {
        throw `getListBlogRadis error`
      }
    }
    return JSON.parse(redisResult)
  } catch (error) {
    throw error
  }
}

export const getListBlog = async (
  profileIdForQuery?: any,
  query?: any
) => {
  return {
    data: await BlogModel.aggregate([
      {
        $match: query
      },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "as": "profile"
        },
      },
      { "$unwind": { "path": "$profile", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "blogdonates",
          "localField": "_id",
          "foreignField": "blog",
          "pipeline": [
            {
              "$group": {
                _id: "$blog",
                totalDonate: { $sum: "$amount" },
              }
            }
          ],
          "as": "blogdonate"
        },
      },
      { "$unwind": { "path": "$blogdonate", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "blogclaimrewards",
          "localField": "_id",
          "foreignField": "blog",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "blogeventrewards",
                "localField": "blogEventReward",
                "foreignField": "_id",
                "as": "blogeventreward"
              },
            },
            { "$unwind": { "path": "$blogeventreward", "preserveNullAndEmptyArrays": true } },
            {
              $group:
              {
                _id: "$blog",
                totalRewardAmount: { $sum: "$blogeventreward.rewardAmount" }
              }
            },
          ],
          "as": "blogreward"
        },
      },
      { "$unwind": { "path": "$blogreward", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "blogcomments",
          "localField": "_id",
          "foreignField": "blog",
          "pipeline": [
            {
              $count: "totalComment"
            },
          ],
          "as": "blogcomment"
        },
      },
      { "$unwind": { "path": "$blogcomment", "preserveNullAndEmptyArrays": true } },
      {
        "$lookup":
        {
          "from": "bloglikes",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$blog", "$$blog_id"]
                }
              }
            }, {
              $project: {
                size: { $size: "$profile" },
                isLike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
              }
            }
          ],
          "as": "bloglike"
        },
      }, {
        "$unwind": { "path": "$bloglike", "preserveNullAndEmptyArrays": true },
      }, {
        "$lookup":
        {
          "from": "blogdislikes",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$blog", "$$blog_id"]
                }
              }
            }, {
              $project: {
                size: { $size: "$profile" },
                isDislike: { $cond: [{ $in: [profileIdForQuery, "$profile"] }, true, false] }
              }
            }
          ],
          "as": "blogdislike"
        },
      },
      {
        "$unwind": { "path": "$blogdislike", "preserveNullAndEmptyArrays": true }
      }, {
        "$lookup":
        {
          "from": "blogshares",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$blog", "$$blog_id"]
                }
              }
            },
            {
              $group:
              {
                _id: "$blog",
                size: { $sum: { $size: "$ipAddress" } },
              }
            },
          ],
          "as": "blogshare"
        },
      },
      {
        "$unwind": { "path": "$blogshare", "preserveNullAndEmptyArrays": true },
      },
      {
        "$lookup":
        {
          "from": "blogtransfers",
          "let": { blog_id: '$_id' },
          pipeline: [
            {
              $match: {
                "$expr": {
                  $and: [
                    { $eq: ["$blog", "$$blog_id"] },
                    { $eq: ["$buyer", profileIdForQuery] }
                  ]
                }
              },
            }, {
              $project: {
                isBuy: { $cond: [{ $eq: ['$status', STATUSTRANSFER[2]] }, true, false] },
              }
            }
          ],
          "as": "blogtransfer"
        },
      },
      {
        "$unwind": { "path": "$blogtransfer", "preserveNullAndEmptyArrays": true },
      },
      {
        $project: {
          _id: 1,
          title: 1,
          type: 1,
          active: 1,
          statusApprove: 1,
          countChar: 1,
          tag: 1,
          image: 1,
          shortDescription: 1,
          blogPrice: 1,
          shortBody: {
            $ifNull: ["$shortBody", null]
          },
          isPaidType: {
            $ifNull: ["$isPaidType", false]
          },
          isBuy: {
            $ifNull: ["$blogtransfer.isBuy", false]
          },
          totalView: "$view",
          createdAt: { $toLong: "$createdAt" },
          publishedAt: { $toLong: "$publishedAt" },
          totalDonate: {
            $ifNull: ["$blogdonate.totalDonate", 0]
          },
          totalEventReward: {
            $ifNull: ["$blogreward.totalRewardAmount", 0]
          },
          isLike: {
            $ifNull: ["$bloglike.isLike", false]
          },
          totalLike: {
            $ifNull: ["$bloglike.size", 0]
          },
          isDislike: {
            $ifNull: ["$blogdislike.isDislike", false]
          },
          totalDislike: {
            $ifNull: ["$blogdislike.size", 0]
          },
          totalComment: {
            $ifNull: ["$blogcomment.totalComment", 0]
          },
          totalShare: {
            $ifNull: ["$blogshare.size", 0]
          },
          profile: {
            _id: "$profile._id",
            role: "$profile.role",
            address: "$profile.address",
            image: "$profile.image",
            name: "$profile.name",
          }
        }
      }
    ])
  }
}