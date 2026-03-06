
import TempPartnerModel from "../../../models/tempPartner"
import PartnerModel from "../../../models/partner"
import {
  IPartnerTempList,
  IQueryTemp,
  IApprove,
  IPartnerSwap
} from "../../../types/partner"
import {
  PARTNER_CONFIG,
  STATUSAPPROVE
} from "../../../consts/project"
import {
  setPartner,
  checkApprove,
} from "../../../utils/project/projectTemp"
import {
  loggerHistoryProduct
} from "../../../middlewares/log"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const listPartner = async (data: IPartnerTempList) => {
  try {
    let query: IQueryTemp = {}
    let page = 0
    let sort = data.sort ? data.sort : '-index'

    if (
      data &&
      data.projectTempId
    ) {
      query.projectTemp = data.projectTempId
    }
    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit ? data.limit : PARTNER_CONFIG.PAGE_LIMIT
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await TempPartnerModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await TempPartnerModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setPartner(result) : [],
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const approvePartner = async (data: IApprove) => {
  try {
    let arrayUpdatePartner = []
    const dateTime = new Date().getTime()
    const checkProject = await TempPartnerModel.findOne({
      _id: data.arrayPartnerId[0]._id
    }).populate({
      path: "projectTemp"
    })
    if (!checkProject) {
      throw `partner not found`
    }
    if (!checkProject.projectTemp.project) {
      throw `project is not approve`
    }
    for (let index = 0; index < data.arrayPartnerId.length; index++) {
      const partnerId = data.arrayPartnerId[index]._id
      const statusApprove = data.statusApprove[index]
      if (!await checkApprove(statusApprove)) {
        throw `statusApprove is wrong`
      }
      const checkDataPartner = await TempPartnerModel.findOne({
        _id: partnerId
      })
      if (statusApprove == STATUSAPPROVE[3]) {
        if (checkDataPartner.partner) {
          if (checkDataPartner.wantDelete == true) {
            await TempPartnerModel.deleteOne({
              _id: partnerId
            })
            await PartnerModel.deleteOne({
              _id: checkDataPartner.partner
            })
          } else {
            const newPartner = await PartnerModel.findOneAndUpdate({
              _id: checkDataPartner.partner
            }, {
              profile: checkDataPartner.profile,
              project: checkProject.projectTemp.project,
              tempPartner: checkDataPartner._id,
              name: checkDataPartner.name,
              image: checkDataPartner.image,
              logo: checkDataPartner.logo,
              index: checkDataPartner.index,
              urlContract: checkDataPartner.urlContract,
              updatedAt: dateTime,
            })
            await TempPartnerModel.findOneAndUpdate({
              _id: partnerId
            }, {
              partner: newPartner._id,
              updatedAt: dateTime,
            })
          }
        } else {
          const newPartner = new PartnerModel({
            profile: checkDataPartner.profile,
            project: checkProject.projectTemp.project,
            tempPartner: checkDataPartner._id,
            name: checkDataPartner.name,
            image: checkDataPartner.image,
            logo: checkDataPartner.logo,
            index: checkDataPartner.index,
            urlContract: checkDataPartner.urlContract,
            createdAt: dateTime,
            updatedAt: dateTime,
          })
          await newPartner.save()
          await TempPartnerModel.findOneAndUpdate({
            _id: partnerId
          }, {
            partner: newPartner._id,
            updatedAt: dateTime,
          })
        }
      }
      const updatePartner = await TempPartnerModel.findOneAndUpdate({
        _id: partnerId
      }, {
        statusApprove: statusApprove,
        wantDelete: statusApprove == STATUSAPPROVE[2] ? "false" : checkDataPartner.wantDelete,
        updatedAt: dateTime,
      }, {
        returnOriginal: false
      })
      await loggerHistoryProduct({
        profileId: checkDataPartner.profile,
        projectTempId: checkDataPartner.projectTemp,
        action: "admin checked",
        tempPartnerId: checkDataPartner._id,
        status: checkDataPartner.statusApprove.toString(),
        event: "partner",
        text: data.text
      })
      arrayUpdatePartner.push({
        _id: checkDataPartner._id,
        project: checkProject.projectTemp.project,
        tempPartner: checkDataPartner._id,
        name: checkDataPartner.name,
        image: checkDataPartner.image,
        logo: checkDataPartner.logo,
        index: checkDataPartner.index,
        statusApprove: updatePartner ? updatePartner.statusApprove : "DELETE",
        wantDelete: checkDataPartner.wantDelete,
        urlContract: checkDataPartner.urlContract,
        isDelete: updatePartner ? false : true,
      })
    }
    return {
      data: arrayUpdatePartner
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const partnerSwap = async (data: IPartnerSwap) => {
  const dateTime = new Date()

  try {

    const processUpdate = async dataUpdate => {

      let bulk = await PartnerModel.collection.initializeUnorderedBulkOp();
      for (const item of dataUpdate) {
        const { partnerId, index } = item
        bulk.find({ _id: ObjectId(partnerId)/*, active: true*/ }).updateOne({ $set: { index, updatedAt: dateTime } });
      }

      const result = await bulk.execute();
      return result;
    }

    await processUpdate(data.listPartner)

    const result = await partnerSwapListServices()

    return {
      ...result
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

const partnerSwapListServices = async () => {

  try {

    const result = await PartnerModel
      .find({})
      .sort({ index: 1 })
      .select({
        name: 1,
        index: 1
      })
      .lean()

    return { data: result }

  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

export {
  listPartner,
  approvePartner,
  partnerSwap
}