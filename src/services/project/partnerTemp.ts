
import TempPartnerModel from "../../models/tempPartner"
import PartnerModel from "../../models/partner"
import ProfileModel from "../../models/profile"
import ProjectTempModel from "../../models/projectTemp"
import {
  checkApprove
} from "../../utils/project/projectTemp"
import {
  ICreatePartner,
  IPartnerTempList,
  IQueryTemp,
  IUpdatePartner,
  IDeletePartner
} from "../../types/partner"
import {
  STATUSAPPROVE,
  PARTNER_CONFIG
} from "../../consts/project"
import {
  setPartner
} from "../../utils/project/projectTemp"
import {
  loggerHistoryProduct
} from "../../middlewares/log"
import {
  checkUrlImage,
  checkLinkUrl
} from "../../helpers/validateFunction"

const createPartner = async (data: ICreatePartner) => {
  try {
    //Validate format input
    await checkUrlImage(data.logo)
    await checkLinkUrl(data.urlContract)
    //Check Approve
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }

    //Find project
    const checkProjecTemp = await ProjectTempModel.findOne({
      _id: data.projectTempId
    }).select({ _id: 1 }).lean()
    if (!checkProjecTemp) {
      throw `projectTemp is wrong`
    }

    const dateTime = new Date().getTime()
    const newPartner: any = new TempPartnerModel({
      profile: data.userId,
      projectTemp: data.projectTempId,
      name: data.name,
      urlContract: data.urlContract,
      logo: data.logo,
      index: data.index,
      createdAt: dateTime,
      updatedAt: dateTime,
      statusApprove: data.statusApprove,
    })

    //Insert
    await newPartner.save()
    await loggerHistoryProduct({
      profileId: newPartner.profile,
      projectTempId: newPartner.projectTemp,
      action: "create",
      tempPartnerId: newPartner._id,
      status: data.statusApprove.toString(),
      event: "partner"
    })
    return {
      data: {
        _id: newPartner._id,
        projectTemp: newPartner.projectTemp,
        name: newPartner.name,
        urlContract: newPartner.urlContract,
        logo: newPartner.logo,
        index: newPartner.index,
        statusApprove: newPartner.statusApprove,
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updatePartner = async (data: IUpdatePartner) => {
  try {
    //Validate format input
    await checkUrlImage(data.logo)
    await checkLinkUrl(data.urlContract)
    //Find partner by id
    const checkPartner = await TempPartnerModel.findOne({
      _id: data.partnerId,
      profile: data.userId,
    }).select({ _id: 1 }).lean()
    if (!checkPartner) {
      throw `partner is not found`
    }

    //Check approvemstatus
    if (!await checkApprove(data.statusApprove)) {
      throw `statusApprove is wrong`
    }

    //Update partner detail
    const resultUpdate: any = await TempPartnerModel.findOneAndUpdate({
      _id: data.partnerId
    }, {
      profile: data.userId,
      name: data.name,
      urlContract: data.urlContract,
      logo: data.logo,
      updatedAt: new Date().getTime(),
      statusApprove: data.statusApprove,
      index: data.index,
    }, {
      returnOriginal: false
    })
    await loggerHistoryProduct({
      profileId: resultUpdate.profile,
      projectTempId: resultUpdate.projectTemp,
      action: "update",
      tempPartnerId: resultUpdate._id,
      status: data.statusApprove.toString(),
      event: "partner"
    })
    return {
      data: {
        _id: resultUpdate._id,
        projectTemp: resultUpdate.projectTemp,
        name: resultUpdate.name,
        urlContract: resultUpdate.urlContract,
        logo: resultUpdate.logo,
        index: data.index,
        statusApprove: resultUpdate.statusApprove,
      }
    }


  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listPartner = async (data: IPartnerTempList) => {
  try {
    let query: IQueryTemp = {
      projectTemp: data.projectTempId,
      profile: data.userId
    }

    let page = 0
    let sort = data.sort ? data.sort : '-index'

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
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean()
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

const deletePartner = async (data: IDeletePartner) => {
  try {
    const dateTime = new Date().getTime()
    //Find the partner which created by user.
    const checkPartner = await TempPartnerModel.findOne({
      _id: data.partnerId,
      profile: data.userId,
    })
    if (!checkPartner) {
      throw `partner is not found`
    }
    const checkPartnerApprove = await PartnerModel.findOne({
      tempPartner: data.partnerId,
    }).select({ _id: 1 }).lean()

    if (checkPartnerApprove) {
      //Update partner's model.
      const resultUpdate: any = await TempPartnerModel.findOneAndUpdate({
        _id: data.partnerId
      }, {
        statusApprove: STATUSAPPROVE[1],
        wantDelete: true,
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
      await loggerHistoryProduct({
        profileId: resultUpdate.profile,
        projectTempId: resultUpdate.projectTemp,
        action: "delete",
        tempPartnerId: resultUpdate._id,
        status: resultUpdate.statusApprove.toString(),
        event: "partner"
      })
      return {
        data: {
          _id: resultUpdate._id,
          projectTemp: resultUpdate.projectTemp,
          name: resultUpdate.name,
          urlContract: resultUpdate.urlContract,
          logo: resultUpdate.logo,
          statusApprove: resultUpdate.statusApprove,
          index: resultUpdate.index,
          wantDelete: resultUpdate.wantDelete,
          isDelete: false
        }
      }
    } else {
      if (data.wantDelete == true) {
        //Delete partner.
        await TempPartnerModel.deleteOne({
          _id: data.partnerId
        })
        await loggerHistoryProduct({
          profileId: checkPartner.profile,
          projectTempId: checkPartner.projectTemp,
          action: "delete",
          tempPartnerId: checkPartner._id,
          status: STATUSAPPROVE[3].toString(),
          event: "partner"
        })
        return {
          data: {
            _id: checkPartner._id,
            projectTemp: checkPartner.projectTemp,
            name: checkPartner.name,
            urlContract: checkPartner.urlContract,
            logo: checkPartner.logo,
            index: checkPartner.index,
            statusApprove: checkPartner.statusApprove,
            wantDelete: true,
            isDelete: true
          }
        }
      } else {
        //Update temp partner
        const resultUpdate: any = await TempPartnerModel.findOneAndUpdate({
          _id: data.partnerId
        }, {
          wantDelete: true,
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })
        await loggerHistoryProduct({
          profileId: resultUpdate.profile,
          projectTempId: resultUpdate.projectTemp,
          action: "delete",
          tempPartnerId: resultUpdate._id,
          status: resultUpdate.statusApprove.toString(),
          event: "partner"
        })
        return {
          data: {
            _id: resultUpdate._id,
            projectTemp: resultUpdate.projectTemp,
            name: resultUpdate.name,
            urlContract: resultUpdate.urlContract,
            logo: resultUpdate.logo,
            index: resultUpdate.index,
            statusApprove: resultUpdate.statusApprove,
            wantDelete: resultUpdate.wantDelete,
            isDelete: false
          }
        }
      }

    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createPartner,
  updatePartner,
  listPartner,
  deletePartner,
}