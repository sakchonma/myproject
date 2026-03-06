import
BannerModel
  from "../../models/banner"
import {
  IProjectBannerAdminCreate,
  IProjectBannerSwapAdmin,
  IProjectBannerList,
  IProjectBannerDelete,
  IProjectBannerUpdate,
  IProjectBannerUpdateStatus,
  IBannerApprove,
} from '../../types/banner'
import {
  loggerHistoryProduct
} from "../../middlewares/log"

// Utils Project Banner
import {
  funcCheckProfilesByAddress,
  funcFilterBannerListCount,
  funcGetBannerById,
  funcCheckProjectBanner,
  funcGetHighestBannerIndex,
  funcCheckTypeAndStatus,
  setBannerAdminResponse
} from '../../utils/banner'

// CONST
import {
  SORT_LIST_BANNER,
  ENUM_STATUS_APPROVE,
  TYPEBANNER
} from '../../consts/banner'
import {
  checkUrlImage,
  checkSizeImage,
  checkLinkUrl,
  checkStartAt
} from '../../helpers/validateFunction'
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

// Project Banner create Services
const projectBannerCreateServices =
  async (data: IProjectBannerAdminCreate) => {
    await Promise.all([
      checkUrlImage(data.imageUrl),
      checkSizeImage(data.size),
      checkLinkUrl(data.linkUrl),
      checkStartAt(data.startAt)
    ]);
    
    const dateTime = new Date().getTime()
    const { address, startAt } = data;
    try {
      const resCheckProfileId =
        await funcCheckProfilesByAddress({ address })

      if (resCheckProfileId) {

        const checkTitle = await BannerModel.findOne({
          title: data.title
        })
        if (checkTitle) {
          throw `Title already exists `
        }

        let endAt: Date = new Date(startAt)
        endAt.setDate(endAt.getDate() + 7)

        const bannerDataSave = new BannerModel({
          profile: resCheckProfileId._id,
          ...data,
          index: -1,
          active: false,
          statusApprove: ENUM_STATUS_APPROVE[2],
          startAt: (new Date(data.startAt)).getTime(),
          endAt: endAt.getTime(),
          createdAt: dateTime,
          updatedAt: dateTime,
        })
        const savedBanner = await bannerDataSave.save()
        await loggerHistoryProduct({
          action: "admin create",
          profileId: resCheckProfileId._id,
          bannerId: savedBanner._id,
          status: ENUM_STATUS_APPROVE[2],
          event: "banner"
        })
        const savedBannerWithData = await BannerModel
          .findById(savedBanner._id)
        return {
          data: savedBannerWithData
        }
      }
    } catch (error: any) {
      throw error.message ? error.message : error
    }
  }

// Project Banner swap Services
const projectBannerSwapServices =
  async (data: IProjectBannerSwapAdmin) => {
    const dateTime = new Date()

    try {

      const processUpdate = async dataUpdate => {

        let bulk = await BannerModel.collection.initializeUnorderedBulkOp();
        for (const item of dataUpdate) {
          const { bannerId, index } = item
          bulk.find({ _id: ObjectId(bannerId), active: true }).updateOne({ $set: { index, updatedAt: dateTime } });
        }

        const result = await bulk.execute();
        return result;
      }

      await processUpdate(data.listBanner)

      const result = await projectAdminSwapListBannerServices(data.type)

      return {
        ...result
      }

    } catch (error: any) {
      throw error.message ? error.message : error
    }

  }

// Project List Banner admin Services
const projectListBannerAdminServices =
  async (data: IProjectBannerList) => {
    let page = 0

    const sort = data.sort === 'createdAt'
      ? `-${SORT_LIST_BANNER[0]}` : `-${SORT_LIST_BANNER[1]}`

    if (
      data &&
      data.page
    ) {
      page = data.page
    }

    const limit = data.limit
    const skip = page <= 1 ? 0 : ((page - 1) * limit)

    const objectRequest = {
      ...(data.type ? {
        type: data.type
      } : {}),
      ...(data.active != null ? {
        active: data.active
      } : {}),
    }

    try {

      const resFileterCountBanner = await
        funcFilterBannerListCount(data)

      const count: number = resFileterCountBanner.length

      if (count < skip) {
        return {
          count: count,
          current: page <= 1 ? 1 : page,
          limit: limit,
          data: [],
        }
      }

      const result = await BannerModel
        .find(objectRequest)
        .populate({
          path: 'profile',
          select: '_id address name image'
        })
        .skip(skip)
        .limit(limit)
        .sort(sort)
        .select({
          updatedAt: 0,
        })
        .lean()

      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: result.length > 0 ? await setBannerAdminResponse(result) : [],
      }

    } catch (error: any) {
      throw error.message ? error.message : error
    }

  }

// Project Delete Banner admin Services
const projectDeleteBannerAdminServices =
  async (data: IProjectBannerDelete) => {

    const { bannerId: _id } = data

    try {

      const resBannerCheck = await funcGetBannerById(data)

      if (resBannerCheck) {

        await BannerModel
          .deleteOne({ _id })

        await loggerHistoryProduct({
          action: "admin delete",
          profileId: resBannerCheck.profile,
          bannerId: _id,
          status: ENUM_STATUS_APPROVE[2],
          event: "banner"
        })
        return {
          data: true
        }

      }

    } catch (error: any) {
      throw error.message ? error.message : error
    }
  }

const projectBannerUpdate = async (data: IProjectBannerUpdate) => {
  try {
    await Promise.all([
      checkUrlImage(data.imageUrl),
      checkSizeImage(data.size),
      checkLinkUrl(data.linkUrl),
      checkStartAt(data.startAt)
    ]);

    const resCheckProfileId =
      await funcCheckProfilesByAddress({ address: data.address })

    const resCheckProjectBanner =
      await funcCheckProjectBanner({ bannerId: data.bannerId })

    const dateTime = new Date().getTime()
    const checkType: string[] = ["header", "footer", "tournament"]

    if (resCheckProfileId &&
      resCheckProjectBanner &&
      checkType.includes(data.type)
    ) {

      if (resCheckProjectBanner.active) {
        throw `Can't update banner that already active`;
      }
      const checkTitle = await BannerModel.findOne({
        title: data.title, _id: { $ne: data.bannerId }
      })
      if (checkTitle) {
        throw `Title already exists `
      }

      const startAt: any = data.startAt
      let endAt: Date = new Date(startAt)
      endAt.setDate(endAt.getDate() + 7)
      const resultUpdate: any = await BannerModel.findOneAndUpdate({
        _id: data.bannerId
      }, {
        title: data.title,
        linkUrl: data.linkUrl,
        size: data.size,
        imageUrl: data.imageUrl,
        type: data.type,
        startAt: data.startAt,
        endAt: endAt.getTime(),
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
      await loggerHistoryProduct({
        action: "admin update",
        profileId: resCheckProfileId._id,
        status: resultUpdate.statusApprove,
        bannerId: resultUpdate._id,
        event: "banner"
      })
      return {
        data: {
          _id: resultUpdate._id,
          title: resultUpdate.title,
          linkUrl: resultUpdate.linkUrl,
          size: resultUpdate.size,
          index: resultUpdate.index,
          imageUrl: resultUpdate.imageUrl,
          type: resultUpdate.type,
          updatedAt: (new Date(resultUpdate.updatedAt)).getTime()
        }
      }
    } else {
      throw `Project banner is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const projectBannerUpdateStatus = async (data: IProjectBannerUpdateStatus) => {
  try {
    const projectBanner = await funcCheckTypeAndStatus({ bannerId: data.bannerId })
    let updateBanner = null
    const dateTime = new Date().getTime()
    if (projectBanner.statusApprove != ENUM_STATUS_APPROVE[2]) {
      throw "Your request has not been approved."
    }
    if (projectBanner.active == data.status) {
      throw "Already in this status."
    }
    if (data.status) {
      const getHighestBannerIndex = await funcGetHighestBannerIndex({ type: projectBanner.type })
      const nextIndex = getHighestBannerIndex + 1

      if (projectBanner.type == TYPEBANNER[1]) {
        if (nextIndex > 4) {
          throw `Project footer banner reach maximum`
        }
      }

      updateBanner = await BannerModel.findOneAndUpdate(
        { _id: data.bannerId },
        {
          active: true,
          activeAt: dateTime,
          index: nextIndex,
          updatedAt: dateTime
        },
        {
          returnOriginal: false
        })
    }
    else {
      updateBanner = await BannerModel.findOneAndUpdate(
        { _id: data.bannerId },
        {
          active: false,
          updatedAt: dateTime,
          index: -1
        },
        {
          returnOriginal: false
        })
    }
    await loggerHistoryProduct({
      action: `admin update active to ${data.status}`,
      profileId: updateBanner.profile,
      status: updateBanner.statusApprove,
      bannerId: updateBanner._id,
      event: "banner"
    })
    return {
      data: updateBanner
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

const approveBanner = async (data: IBannerApprove) => {
  try {
    let arrayUpdateBanner = []
    const dateTime = new Date().getTime()
    for (const requestBanner of data.arrayBanner) {
      const getBanner = await BannerModel.findById({
        _id: requestBanner.bannerId
      })
      if (!getBanner) {
        throw `Project banner is not found`
      }
      let result: any = null
      if (getBanner.statusApprove == ENUM_STATUS_APPROVE[2] && getBanner.wantDelete) {
        result = await approveDeleteBanner(getBanner, requestBanner)
      } else if (getBanner.statusApprove == ENUM_STATUS_APPROVE[1] && !getBanner.active && !getBanner.wantDelete) {
        result = await approveCreateAndUpdateBanner(getBanner, requestBanner)
      } else {
        throw `Don't match any action.`
      }
      arrayUpdateBanner.push({
        _id: getBanner._id,
        statusApprove: result,
      })
    }
    return {
      data: arrayUpdateBanner
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const approveDeleteBanner = async (getBanner: any, requestBanner: any) => {
  try {

    const dateTime = new Date()
    let result: any = null
    if (requestBanner.statusApprove == ENUM_STATUS_APPROVE[2]) {
      await BannerModel.deleteOne({
        _id: requestBanner.bannerId
      })
      if (getBanner.type == TYPEBANNER[1]) {
        const activeBanner = await BannerModel.find({ active: true, type: TYPEBANNER[1] })
          .sort({ index: 1 })
          .select({ index: 1 })
          .lean()
        let bulk = await BannerModel.collection.initializeUnorderedBulkOp();
        for (let i = 0; i < activeBanner.length; i++) {
          bulk.find({ _id: ObjectId(activeBanner[i]._id) }).updateOne({ $set: { index: i, updatedAt: dateTime } });
        }
        await bulk.execute();
      }
      result = "Delete"

      await loggerHistoryProduct({
        action: "admin approve delete",
        profileId: getBanner.profile,
        bannerId: requestBanner.bannerId,
        status: ENUM_STATUS_APPROVE[2],
        event: "banner"
      })
    } else {
      const resultUpdate = await BannerModel.findOneAndUpdate({
        _id: requestBanner.bannerId
      }, {
        statusApprove: ENUM_STATUS_APPROVE[2],
        wantDelete: false,
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
      result = ENUM_STATUS_APPROVE[4]
      await loggerHistoryProduct({
        action: "admin reject delete",
        profileId: resultUpdate.profile,
        bannerId: resultUpdate._id,
        status: resultUpdate.statusApprove,
        event: "banner"
      })
    }
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const approveCreateAndUpdateBanner = async (getBanner: any, requestBanner: any) => {
  try {

    const dateTime = new Date().getTime()
    let result: any = null
    if (requestBanner.statusApprove == ENUM_STATUS_APPROVE[4]) {
      const updateResult = await BannerModel.findOneAndUpdate({
        _id: requestBanner.bannerId
      }, {
        statusApprove: ENUM_STATUS_APPROVE[4],
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
      result = ENUM_STATUS_APPROVE[4]
      await loggerHistoryProduct({
        action: "admin reject active",
        profileId: updateResult.profile,
        bannerId: updateResult._id,
        status: updateResult.statusApprove,
        event: "banner"
      })
      if (requestBanner.active) {
        throw "Can't reject banner with active status"
      }
    } else {
      if (requestBanner.active) {
        const getHightestIndex = await funcGetHighestBannerIndex({ type: getBanner.type })
        const nextIndex = getHightestIndex + 1
        if (getBanner.type == TYPEBANNER[1]) {
          if (nextIndex > 4) {
            throw `Project footer banner reach maximum`
          }
        }
        const updateResult = await BannerModel.findOneAndUpdate({
          _id: requestBanner.bannerId
        }, {
          statusApprove: ENUM_STATUS_APPROVE[2],
          active: true,
          activeAt: dateTime,
          updatedAt: dateTime,
          index: nextIndex
        }, {
          returnOriginal: false
        })
        result = ENUM_STATUS_APPROVE[2]
        await loggerHistoryProduct({
          action: "admin approve active",
          profileId: updateResult.profile,
          bannerId: updateResult._id,
          status: updateResult.statusApprove,
          event: "banner"
        })
      }
      else {
        const updateResult = await BannerModel.findOneAndUpdate({
          _id: requestBanner.bannerId
        }, {
          statusApprove: ENUM_STATUS_APPROVE[2],
          updatedAt: dateTime
        }, {
          returnOriginal: false
        })
        result = ENUM_STATUS_APPROVE[2]
        await loggerHistoryProduct({
          action: "admin approve and waiting for active",
          bannerId: updateResult._id,
          profileId: updateResult.profile,
          status: updateResult.statusApprove,
          event: "banner"
        })
      }
    }
    return result
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

// Project Banner swap List Services
const projectAdminSwapListBannerServices =
  async (bannerType) => {

    try {

      const result = await BannerModel
        .find({ active: true, type: bannerType })
        .sort({ index: 1 })
        .select({
          title: 1,
          type: 1,
          index: 1
        })
        .lean()

      return { data: result }

    } catch (error: any) {
      throw error.message ? error.message : error
    }

  }

export {
  projectBannerCreateServices,
  projectBannerSwapServices,
  projectListBannerAdminServices,
  projectDeleteBannerAdminServices,
  projectBannerUpdate,
  projectBannerUpdateStatus,
  approveBanner,
  projectAdminSwapListBannerServices,
}