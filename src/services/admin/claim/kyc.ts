import {
  IClaimKYCList,
  IClaimKYCDetail,
  IUpdateClaimKYC
} from "../../../types/claim"
import {
  STATUS_VERIFY
} from "../../../consts/projectClaim"
import {
  FEATURE_NAME
} from "../../../consts/notification"
import {
  checkStatusVerify
} from "../../../utils/projectClaim"
import ProjectClaimModel from "../../../models/projectClaim"
import NotificationModel from "../../../models/notification"
import FeatureModel from "../../../models/feature"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId
import {
  prepareQuery
} from "../../../helpers/query"

const listClaimKYC = async (data: IClaimKYCList) => {
  try {

    if (!await checkStatusVerify(data.statusVerify)) {
      throw `statusVerify is wrong`
    }
    let page = data.page
    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    let queryStatusVerify: any = { $ne: null }

    let searchProject: any = {
      name: { $ne: null }
    }
    if (data.search) {
      searchProject.name = { '$regex': await prepareQuery(data.search), '$options': 'i' }
    }
    if (data.chainId) {
      searchProject.onChainId = ObjectId(data.chainId.toString())
    }
    if (data.statusVerify) {
      queryStatusVerify = data.statusVerify
    }

    const totalProjectClaim = await ProjectClaimModel.aggregate([
      {
        "$match": {
          statusVerify: queryStatusVerify
        }
      }, {
        $group: {
          _id: { profile: '$profile', project: '$project' },
          doc: { $last: '$$ROOT' }
        }
      },
      {
        $project: {
          _id: "$doc._id",
          statusClaim: "$doc.statusClaim",
          profile: "$doc.profile",
          createdAt: "$doc.createdAt",
          updatedAt: "$doc.updatedAt",
          statusVerify: "$doc.statusVerify",
          updatedBy: "$doc.updatedBy",
          createdBy: "$doc.createdBy",
          name: "$doc.name",
          token: "$doc.token",
          projectAddress: "$doc.projectAddress",
          balancevault: "$doc.balancevault",
          project: "$doc.project",
          email: "$doc.email",
          hashKeyOwner: "$doc.hashKeyOwner",
        }
      }, {
        "$lookup":
        {
          "from": "projects",
          "localField": "project",
          "foreignField": "_id",
          "pipeline": [
            {
              "$match": searchProject
            },
            {
              "$lookup":
              {
                "from": "chains",
                "localField": "onChainId",
                "foreignField": "_id",
                "as": "chain"
              }
            },
            { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
          ],
          "as": "project"
        }
      },
      { "$unwind": { "path": "$project" } },
      {
        $count: "total"
      }])

    const count = totalProjectClaim.length > 0 ? totalProjectClaim[0].total : 0
    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const foundList = await ProjectClaimModel.aggregate([
      {
        "$match": {
          statusVerify: queryStatusVerify
        }
      }, {
        $group: {
          _id: { profile: '$profile', project: '$project' },
          doc: { $last: '$$ROOT' }
        }
      },
      {
        $project: {
          _id: "$doc._id",
          statusClaim: "$doc.statusClaim",
          profile: "$doc.profile",
          createdAt: "$doc.createdAt",
          updatedAt: "$doc.updatedAt",
          statusVerify: "$doc.statusVerify",
          updatedBy: "$doc.updatedBy",
          createdBy: "$doc.createdBy",
          name: "$doc.name",
          project: "$doc.project",
          email: "$doc.email",
          hashKeyOwner: "$doc.hashKeyOwner",
          linkIn: '$doc.linkIn',
          webProject: '$doc.webProject',
          imageKyc: '$doc.imageKyc'
        }
      },
      {
        "$lookup":
        {
          "from": "projects",
          "localField": "project",
          "foreignField": "_id",
          "pipeline": [
            {
              "$match": searchProject
            },
            {
              "$lookup":
              {
                "from": "chains",
                "localField": "onChainId",
                "foreignField": "_id",
                "pipeline": [
                  {
                    $project: {
                      id: "$_id",
                      name: "$name"
                    }
                  }
                ],
                "as": "chain"
              }
            },
            { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
            {
              $project: {
                id: '$_id',
                name: '$name',
                chain: '$chain'
              }
            }
          ],
          "as": "project"
        }
      },
      { "$unwind": { "path": "$project" } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "pipeline": [{
            $project: {
              id: '$_id',
              name: '$name',
              image: '$image',
              email: '$email'
            }
          }
          ],
          "as": "profile"
        }
      },
      { "$unwind": { "path": "$profile" } },
      {
        $sort: {
          "createdAt": 1
        }
      },
      {
        $skip: skip
      },
      {
        $limit: limit
      }, {
        $project: {
          name: '$name',
          project: {
            id: '$project.id',
            name: '$project.name'
          },
          profile: {
            id: '$profile.id',
            name: '$profile.name',
            image: '$profile.image',
            email: '$profile.email'
          },
          statusVerify: '$statusVerify',
          statusClaim: '$statusClaim',
          chain: {
            id: '$project.chain.id',
            name: '$project.chain.name'
          },
          linkIn: '$linkIn',
          webProject: '$webProject',
          imageKyc: '$imageKyc'
        }
      }])

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: foundList,
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const detailClaimKYC = async (data: IClaimKYCDetail) => {
  try {

    const foundKYC = await ProjectClaimModel.aggregate([
      {
        "$match": {
          _id: ObjectId(data.id.toString())
        }
      },
      {
        "$lookup":
        {
          "from": "projects",
          "localField": "project",
          "foreignField": "_id",
          "pipeline": [
            {
              "$lookup":
              {
                "from": "chains",
                "localField": "onChainId",
                "foreignField": "_id",
                "pipeline": [
                  {
                    $project: {
                      id: "$_id",
                      name: "$name"
                    }
                  }
                ],
                "as": "chain"
              }
            },
            { "$unwind": { "path": "$chain", "preserveNullAndEmptyArrays": true } },
            {
              $project: {
                id: '$_id',
                name: '$name',
                chain: '$chain'
              }
            }
          ],
          "as": "project"
        }
      },
      { "$unwind": { "path": "$project" } },
      {
        "$lookup":
        {
          "from": "profiles",
          "localField": "profile",
          "foreignField": "_id",
          "pipeline": [{
            $project: {
              id: '$_id',
              name: '$name',
              image: '$image',
              email: '$email'
            }
          }
          ],
          "as": "profile"
        }
      },
      { "$unwind": { "path": "$profile" } },
      {
        $project: {
          name: '$name',
          project: {
            id: '$project.id',
            name: '$project.name'
          },
          profile: {
            id: '$profile.id',
            name: '$profile.name',
            image: '$profile.image',
            email: '$profile.email'
          },
          statusVerify: '$statusVerify',
          statusClaim: '$statusClaim',
          chain: {
            id: '$project.chain.id',
            name: '$project.chain.name'
          },
          linkIn: '$linkIn',
          webProject: '$webProject',
          imageKyc: '$imageKyc'
        }
      }])

    return {
      data: foundKYC.length > 0 ? foundKYC[0] : null
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}
const updateClaimKYC = async (data: IUpdateClaimKYC) => {
  try {

    if (!await checkStatusVerify(data.statusVerify)) {
      throw `statusVerify is wrong`
    }
    const dateTime = new Date().getTime()
    const updateKYC = await ProjectClaimModel.findOneAndUpdate({
      _id: data.claimId
    }, {
      statusVerify: data.statusVerify,
      updatedBy: "Admin"
    }, {
      new: true
    }).lean()

    if (!updateKYC) {
      throw `KYC is not found!. Please try again.`
    }

    let foundClaimFeature = await FeatureModel.findOne({
      name: FEATURE_NAME[0]
    }).select({ _id: 1 }).lean()

    if (!foundClaimFeature) {
      foundClaimFeature = new FeatureModel({
        name: FEATURE_NAME[0],
        createdAt: dateTime
      })
      await foundClaimFeature.save()
    }

    if (data.statusVerify === STATUS_VERIFY[0]) {
      const newNotification = new NotificationModel({
        profile: updateKYC.profile,
        feature: foundClaimFeature._id,
        featureId: updateKYC._id,
        message: "You can claim project",
        isRead: false,
        statusVerify: data.statusVerify,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await newNotification.save()
    } else if (data.statusVerify === STATUS_VERIFY[1]) {
      const newNotification = new NotificationModel({
        profile: updateKYC.profile,
        feature: foundClaimFeature._id,
        featureId: updateKYC._id,
        message: "You can't claim project",
        isRead: false,
        statusVerify: data.statusVerify,
        createdAt: dateTime,
        updatedAt: dateTime
      })
      await newNotification.save()
    }
    return {
      data: {
        message: "The data has been updated successfully."
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  listClaimKYC,
  detailClaimKYC,
  updateClaimKYC
}