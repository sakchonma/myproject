import
BannerModel
  from "../models/banner"

import
ProfileModel
  from "../models/profile"

import {
  IProjectBannerCreateOwner,
  IProjectBannerOwnerUpdate,
  IBannerList,
  IQueryBanner,
  IDeleteBanner, 
  IBannerListOwner
} from '../types/banner'

import {
  loggerHistoryProduct
} from "../middlewares/log"

// Utils Project Banner
import {
  funcCheckBannerListFooter,
  setBanner,
  checkApprove,
  packagePurchaseOwnerBuildJoin,
  funcCheckProfilesByAddress,
  listBannerFooterResp,
  bannerHeadResp
} from '../utils/banner'

import {
  convertTime
} from '../helpers/prepareData'
import {
  BANNER_CONFIG,
  ENUM_STATUS_APPROVE,
  TYPEBANNER
} from "../consts/banner"
import PackagePurchase from "../models/packagePurchase"

const projectBannerHeader = async () => {
  try {
    const projectBannerHeader = await BannerModel.find({
      active: true,
      type: "header"
    }, {
      _id: 1,
      profile: 1,
      title: 1,
      address: 1,
      imageUrl: 1,
      size: 1,
      linkUrl: 1,
      startAt: 1,
      endAt: 1
    }).lean()
    return {
      data: projectBannerHeader.length > 0 ? await bannerHeadResp(projectBannerHeader) : []
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

// Project List Banner Footer Services
const projectListBannerFooterServices = async () => {
    try {
      const resBannerListFooter =
        await funcCheckBannerListFooter()

      return {
        data: resBannerListFooter.length > 0 ? await listBannerFooterResp(resBannerListFooter) : []
      }

    } catch (error: any) {
      throw error.message ? error.message : error
    }
  }

const createOwnerBanner = async (data: IProjectBannerCreateOwner) => {
  try {
    const profileData = await ProfileModel.findOne({address: data.address});
    const dateTime = new Date().getTime()
    if (profileData) {
      if (!await checkApprove(data.statusApprove)) {
        throw `statusApprove is wrong`;
      }
      if(data.type == TYPEBANNER[1]){
        const totalBanner = await BannerModel.find({
          type: TYPEBANNER[1],
          statusApprove: { $ne: ENUM_STATUS_APPROVE[4]},
          profile: profileData._id
        })
        if(totalBanner.length >= 5){
          throw `Footer banner reach maximum`;
        }
      }
      let endAt: Date = new Date(data.startAt)
      endAt.setDate(endAt.getDate() + 7)
      const checkTitle = await BannerModel.findOne({
        title: data.title
      })
      if (!checkTitle) {
        const newOwnerBanner: any = new BannerModel({
          profile: profileData._id,
          title: data.title,
          imageUrl: data.imageUrl,
          size: data.size,
          linkUrl: data.linkUrl,
          index: -1,
          type: data.type,
          startAt: (new Date(data.startAt)).getTime(),
          endAt: endAt.getTime(),
          createdAt: dateTime,
          updatedAt: dateTime,
          address: data.address,
          statusApprove: data.statusApprove,
        })
        const newOwnerBannerSave = await newOwnerBanner.save();
        await loggerHistoryProduct({
          action: "user create",
          profileId: profileData._id,
          bannerId: newOwnerBannerSave._id,
          status: newOwnerBannerSave.statusApprove,
          event: "banner"
        })
        return {
          data: newOwnerBannerSave
        }
      } else {
        throw `Title already exists`
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateOwnerBanner = async (data: IProjectBannerOwnerUpdate) => {
  try {
    const profileData = await ProfileModel.findOne({ address: data.address })
    const dateTime = new Date().getTime()
    if (profileData) {
      if (!await checkApprove(data.statusApprove)) {
        throw `statusApprove is wrong`
      }
      const checkBanner = await BannerModel.findOne({
        _id: data.bannerId,
        profile: profileData._id
      })
      const checkTitle = await BannerModel.findOne({
        title: data.title, _id: { $ne: data.bannerId }
      })
      if (checkBanner) {
        if(checkBanner.active){
          throw `Can't update banner that already active`;
        }
        if (!checkTitle) {
          const startAt: any = data.startAt
          let endAt: Date = new Date(startAt)
          endAt.setDate(endAt.getDate() + 7)

          const resultUpdate: any = await BannerModel.findOneAndUpdate({
            _id: data.bannerId
          }, {
            title: data.title,
            imageUrl: data.imageUrl,
            size: data.size,
            linkUrl: data.linkUrl,
            type: data.type,
            startAt: data.startAt,
            endAt: endAt.getTime(),
            updatedAt: dateTime,
            statusApprove: data.statusApprove,
          }, {
            returnOriginal: false
          })

          await loggerHistoryProduct({
            action: "user update",
            profileId: profileData._id,
            bannerId: resultUpdate._id,
            status: resultUpdate.statusApprove,
            event: "banner"
          })
          return {
            data: {
              _id: resultUpdate._id,
              title: resultUpdate.title,
              imageUrl: resultUpdate.imageUrl,
              size: resultUpdate.size,
              linkUrl: resultUpdate.linkUrl,
              index: resultUpdate.index,
              type: resultUpdate.type,
              startAt: (new Date(resultUpdate.startAt)).getTime(),
              endAt: (new Date(resultUpdate.endAt)).getTime(),
              statusApprove: resultUpdate.statusApprove,
            }
          }
        } else {
          throw `Title already exists `
        }
        
      } else {
        throw `Banner is not found`
      }
    } else {
      throw `User with public address is not found`
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listBanner = async (data: IBannerList) => {
  try {
    let query: IQueryBanner = {}
    let page = 0
    let sort = '-startAt'
    
    const typeCheck: string[] = ["header", "footer", "tournament"]

    if (
        data &&
        typeCheck.includes(data.type)
    ) {
        query.type = data.type
    }
    if (
      data &&
      data.page 
    ) {
      page = data.page
    }

    const limit = BANNER_CONFIG.PAGE_LIMIT
    const skip = page <= 1 ? 0 : ((page - 1) * limit)
    const count: number = await BannerModel.countDocuments(query)

    if (count < skip) {
      return {
        count: count,
        current: page <= 1 ? 1 : page,
        limit: limit,
        data: [],
      }
    }
    const result = await BannerModel
      .find(query)
      .skip(skip)
      .limit(limit)
      .sort(sort)
    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? await setBanner(result) : [],
    }
  } catch (error: any) {

    throw error.message ? error.message : error
  }
}

const listBannerByOwner = async (data: IBannerListOwner) => {
  try {
    const {
      address,
      active
    } = data
    if (!address) {
      throw `Address invalid request error`
    }
    const profileInfo = await ProfileModel.findOne({
      address: address
    })
    if (!profileInfo) {
      throw `Profile not found`
    }

    const packagePurchaseOwner = await PackagePurchase
      .aggregate(packagePurchaseOwnerBuildJoin(profileInfo._id, active))
    const bannerCount = await BannerModel.find({
      profile: profileInfo._id
    }).countDocuments()

    return {
      data: {
        limitBanner: packagePurchaseOwner.length ? packagePurchaseOwner[0].limitBanner : 0,
        usedBanneredAmount: +bannerCount,
        currentBanner: packagePurchaseOwner.length ? packagePurchaseOwner[0].limitBanner - bannerCount : 0
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteBanner = async (data: IDeleteBanner) => {
  try {
    const profileData = await ProfileModel.findOne({ 
      address: data.address 
    })
    const dateTime = new Date().getTime()
    if (!profileData) {
      throw `User with public address is not found`
    }
    const bannerDetail = await BannerModel.findOne({
      _id: data.bannerId,
      profile: profileData._id,
    })
    if (!bannerDetail) {
      throw `Banner is not found`
    }
    let resultUpdate: any 
    if (data.wantDelete === true && bannerDetail.active === false) {
      if ( 
        bannerDetail.statusApprove === ENUM_STATUS_APPROVE[0] || 
        bannerDetail.statusApprove === ENUM_STATUS_APPROVE[1] || 
        bannerDetail.statusApprove === ENUM_STATUS_APPROVE[3] || 
        bannerDetail.statusApprove === ENUM_STATUS_APPROVE[4] 
      ) {
        await BannerModel.deleteOne({
          _id: data.bannerId
        })
      }
      await loggerHistoryProduct({
        action: "user delete",
        profileId: profileData._id,
        status: ENUM_STATUS_APPROVE[2],
        bannerId: data.bannerId,
        event: "banner"
      })
      resultUpdate = "Delete succeed"
    } else {
      resultUpdate = await BannerModel.findOneAndUpdate({
        _id: data.bannerId
      }, {
        wantDelete: data.wantDelete,
        updatedAt: dateTime
      }, {
        returnOriginal: false
      })
      await loggerHistoryProduct({
        action: "user request delete",
        profileId: profileData._id,
        status: ENUM_STATUS_APPROVE[2],
        bannerId: data.bannerId,
        event: "banner"
      })
    }
    return {
      data: resultUpdate
    }
      
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const getCountDateBannerList = async () => {
  try {
    const bannerInfo = await BannerModel.aggregate(
      [
        {
          $match: {
            active: true,
            startAt: {
              $gte: new Date()
            }
          }
        },
        {
          $group: {
            _id: {
              startAt: "$startAt",
              endAt: "$endAt",
            },
            count:{ $sum: 1}
          }

        },
        {
          $project:
            {
              "_id": 0,
              "startAt": "$_id.startAt",
              "endAt": "$_id.endAt",
              "count": 1
            }
        }
      ]
    )
    return {
      data: bannerInfo
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const bannerTournament = async () => {
  try {
    const bannerTournament = await BannerModel.find({
      active: true,
      type: "tournament"
    }, {
      _id: 1,
      profile: 1,
      title: 1,
      address: 1,
      imageUrl: 1,
      size: 1,
      linkUrl: 1,
      startAt: 1,
      endAt: 1
    }).lean()
    return {
      data: bannerTournament.length > 0 ? await bannerHeadResp(bannerTournament) : []
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  projectBannerHeader,
  projectListBannerFooterServices,
  createOwnerBanner,
  updateOwnerBanner,
  listBanner,
  deleteBanner,
  getCountDateBannerList,
  listBannerByOwner,
  bannerTournament
}