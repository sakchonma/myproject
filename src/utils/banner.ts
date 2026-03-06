import
BannerModel
  from "../models/banner"

import
ProfileModel
  from "../models/profile"

import {
  IProjectBannerCreate,
  IProjectBannerSwap,
  IProjectBannerUpdate,
  IProjectBannerList,
  IProjectBannerDelete,
  IProjectHighestBannerIndex
} from "../types/banner"

import {
  TYPEBANNER,
  ENUM_STATUS_APPROVE
} from '../consts/banner'
import mongoose from "mongoose"

const ObjectId = mongoose.Types.ObjectId

// function Check profiles By address
export const funcCheckProfilesByAddress =
  async (data: IProjectBannerCreate) => {
    const { address } = data
    try {
      const resProfile = await ProfileModel
        .findOne({ address })
      if (!resProfile) throw `Can't find profiles`
      return resProfile
    } catch (error: any) {
      throw error
    }
  }

// function Check Banners index duplicate
export const funcCheckBannersIndexDuplicate = 
  async (data: IProjectBannerCreate) => {
    const resDuplicateTypeFooter = await BannerModel
      .find({type: "footer"})

    const resDuplicateTypeHeader = await BannerModel
      .find({type: "header"})

    return resDuplicateTypeFooter
}

// function Check  banner
export const funcCheckSwapBanner =
  async (data: IProjectBannerSwap) => {
    const { bannerId: _id, type: typeRequest } = data
    const resBanner = await BannerModel
      .findOne({ _id })
    if (!resBanner) {
      throw `Can't find banner`
    } else {
      return resBanner
    }
}

// funcFindItemIndex
export const funcFindItemIndex = 
  async (id, type) => {
    const resData = await BannerModel
      .find({
        type: type,
        active: true
      });

    const res = await resData
      .findIndex((item) => item.index == id)

    if (res !== -1) {
      return res
    } else {
      throw `Can't not swap banner`
    }
}

// funcFindItemHeaderIndex
export const funcFindItemHeaderIndex = 
  async (id, type) => {
    const resTypeFooter = await BannerModel
      .find({
        type: type,
        active: true
      });

    const res = await resTypeFooter
      .findIndex((item) => item.index == id)

    if (res !== -1) {
      return res
    } else {
      throw `Can't not swap banner`
    }
}

// resfooterCheckIndexDup
export const funcfooterCheckIndexDup =
  async (formIndex, toIndex) => {
    if (formIndex == toIndex) {
      throw `Can't not swap banner`
    } else {
      return true
    }
}

// funcCheckHeaderIndexDup
export const funcCheckHeaderIndexDup =
  async (formIndex, toIndex) => {
    if (formIndex == toIndex) {
      throw `Can't not swap banner`
    } else {
      return true
    }
}

// funcFindItemHeader
export const funcFindItemHeader = 
  async (id) => {

    const resTypeFooter = await BannerModel
      .find({
        type: 'header',
        active: true
      });

    const res = await resTypeFooter
      .findIndex((item) => item.index == id)

    if (res !== -1) {
      return res
    } else {
      throw `Can't not swap banner`
    }
}

// DataFooter
export const funcDataFooter = 
  async () => {

    const resDataFooter = await BannerModel
      .find({
        type: 'footer'
      });

    return resDataFooter
}

// DataHeader
export const funcDataHeader = 
  async (bannerId) => {

    const resDataHeader = await BannerModel
      .find({
        _id: bannerId,
        type: 'header'
    });

    return resDataHeader
}

// CheckDataFormFooter
export const funcCheckDataFormFooter = 
  async (bannerId) => {

    const resDataFooter = await BannerModel
      .find({
        _id: bannerId
    });

    return resDataFooter
}

// CheckDataHeaderByBannerId
export const funcCheckDataHeaderByBannerId = 
  async (bannerId) => {

    const resDataFooter = await BannerModel
      .find({
        _id: bannerId
    });

    return resDataFooter
}


// function Check  banner list footer
export const funcCheckBannerListFooter =
  async () => {
    try {
      const resBannerListFooter = await BannerModel
          .find({
            active: true,
            type: TYPEBANNER[1]
          },
          {
            _id: 1,
            profile: 1,
            title: 1,
            address: 1,
            imageUrl: 1,
            size: 1,
            linkUrl: 1,
            startAt: 1,
            endAt: 1
          }
        )
        .sort('-index')
        .limit(5).lean()
      if (resBannerListFooter) {
        return resBannerListFooter
      } else {
        return []
      }
    } catch (error: any) {
      throw error
    }
}

// function filter banner list admin
export const funcFilterBannerListCount =
  async (data: IProjectBannerList) => {
    const { type: typeRequest,
      active: activeRequest } = data
    const objectRequest = {
      ...(typeRequest ? {
        type: typeRequest
      } : {}),
      ...(activeRequest == true || activeRequest == false ? {
        active: activeRequest
      } : {}),
    }
    const dataBanner = await BannerModel
      .find(objectRequest)
      .lean()
    return dataBanner
}

// function Check banner id
export const funcCheckBannerById =
  async (data: IProjectBannerDelete) => {
    const { bannerId: _id } = data
    const resBanner = await BannerModel
      .findOne({ _id })
    if (!resBanner) {
      throw `Can't find banner`
    }
    return true
}

export const funcGetBannerById =
  async (data: IProjectBannerDelete) => {
    const { bannerId: _id } = data
    const resBanner = await BannerModel
      .findOne({ _id })
    if (!resBanner) {
      throw `Can't find banner`
    }
    return resBanner
}

export const funcCheckProjectBanner =
  async (data: IProjectBannerUpdate) => {
    const { bannerId } = data
    try {
      const resBanner = await BannerModel
        .findOne({ _id: bannerId })
      if (!resBanner) throw `Not found this project banner`
      return resBanner
    } catch (error: any) {
      throw error
    }
}

export const funcCheckTypeAndStatus =
  async (data: IProjectBannerUpdate) => {
    const { bannerId } = data
    try {
      const resBanner = await BannerModel
        .findOne({ _id: bannerId }).select({type: 1, active: 1, statusApprove: 1})
      if (!resBanner) throw `Not found this project banner`
      return resBanner
    } catch (error: any) {
      throw error
    }
}

export const funcGetHighestBannerIndex =
  async (data: IProjectHighestBannerIndex) => {
    const { type } = data
    try {
      const getHighestBannerIndex = await BannerModel.find({
        type,
        active: true
      }).sort({index:-1}).limit(1).lean()
      if (getHighestBannerIndex.length==0){
        return -1
      }
      return getHighestBannerIndex[0].index
    } catch (error: any) {
      throw error
    }
}

export const checkApprove = async (status: String) => {
  if (!status) {
    return true
  }
  let indexStatus = 0
  if (status) {
    indexStatus = ENUM_STATUS_APPROVE.findIndex((approve: any) => {
      return approve.toString() === status.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}

export const setBanner = async (data?: any) => {
  if (!data) {
    return []
  }
  let banner = []
  for (let index = 0; index < data.length; index++) {
    banner.push({
      _id: data[index]._id,
      profile: data[index].profile,
      title: data[index].title,
      imageUrl: data[index].imageUrl,
      size: data[index].size,
      linkUrl: data[index].linkUrl,
      index: data[index].index,
      type: data[index].type,
      startAt: (new Date(data[index].startAt)).getTime(),
      endAt: (new Date(data[index].endAt)).getTime(),
      statusApprove: data[index].statusApprove,
      wantDelete: data[index].wantDelete,
    })
  }
  return banner
}
export const setBannerAdminResponse = async (data?: any) => {
  if (!data) {
    return []
  }
  let banner = []
  for (let index = 0; index < data.length; index++) {
    banner.push({
      _id: data[index]._id,
      statusApprove: data[index].statusApprove,
      index: data[index].index,
      wantDelete: data[index].wantDelete,
      active: data[index].active,
      activeAt: (new Date(data[index].activeAt)).getTime(),
      createdAt: (new Date(data[index].createdAt)).getTime(),
      endAt: (new Date(data[index].endAt)).getTime(),
      startAt: (new Date(data[index].startAt)).getTime(),
      profile: data[index].profile,
      title: data[index].title,
      imageUrl: data[index].imageUrl,
      size: data[index].size,
      linkUrl: data[index].linkUrl,
      type: data[index].type
    })
  }
  return banner
}
export const listBannerFooterResp = async (data?: any) => {
  if (!data) {
    return []
  }
  let banners = []
  for (let index = 0; index < data.length; index++) {
    banners.push({
      _id: data[index]._id,
      endAt: (new Date(data[index].endAt)).getTime(),
      startAt: (new Date(data[index].startAt)).getTime(),
      title: data[index].title,
      profile: data[index].profile,
      address: data[index].address,
      imageUrl: data[index].imageUrl,
      size: data[index].size,
      linkUrl: data[index].linkUrl,
    })
  }
  return banners
}
export const bannerHeadResp = async (data?: any) => {
  if (!data) {
    return []
  }
  let banners = []
  for (let index = 0; index < data.length; index++) {
    banners.push({
      _id: data[index]._id,
      profile: data[index].profile,
      address: data[index].address,
      endAt: (new Date(data[index].endAt)).getTime(),
      startAt: (new Date(data[index].startAt)).getTime(),
      title: data[index].title,
      imageUrl: data[index].imageUrl,
      size: data[index].size,
      linkUrl: data[index].linkUrl
    })
  }
  return banners
}

export const setBannerCount = async (data?: any, count?: any) => {
  if (!data) {
    return []
  }
  let banner = []
  for (let index = 0; index < data.length; index++) {
    banner.push({
      startAt: (new Date(data[index].startAt)).getTime(),
      endAt: (new Date(data[index].endAt)).getTime(),
      count: count
    })
  }
  return banner
}

export const packagePurchaseOwnerBuildJoin = (profile: string, active: boolean) => {
  return [
    {
      $match: {
        profile: ObjectId(profile),
        active: active
      }
    }, {
      "$lookup":
        {
          "from": "votingcontests",
          "localField": "contest",
          "foreignField": "_id",
          "as": "contests"
        }
    }, {
      "$unwind": "$contests"
    }, {
      "$lookup":
        {
          "from": "packages",
          "localField": "package",
          "foreignField": "_id",
          "as": "package"
        }
    }, {
      "$unwind": "$package"
    },
    {
      $group:
        {
          _id: "",
          limitBanner: {$sum: "$package.limitBanner"},
        }
    }
  ]
}

