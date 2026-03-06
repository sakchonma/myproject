import ProfileModel from "../../models/profile"
import MarketplaceItemModel from "../../models/marketplaceItem"
import MarketplaceSellModel from "../../models/marketplaceSell"
import {
  IDetailMarketPlaceProfile,
  IUpdateMarketPlaceProfile,
} from "../../types/marketplaceProfile"
import {
  checkUrlImage,
} from "../../helpers/validateFunction"
import mongoose from "mongoose"
const ObjectId = mongoose.Types.ObjectId

const detailMarketPlaceProfile = async (data: IDetailMarketPlaceProfile) => {
  try {
    const profileData = await ProfileModel.findOne({ _id: data.userId })
    if (!profileData) {
      throw `Profile is not found`
    }
    const marketplaceItemData = await MarketplaceItemModel.find({ sellerId: data.userId })
      .populate({ path: 'chain', select: '_id name' })
      .populate({ path: 'tag', select: '_id name' })
      .lean()
    const marketplaceSellData = await MarketplaceSellModel.find({ sellerId: data.userId }).lean()

    const listed = ((marketplaceSellData.length / marketplaceItemData.length) * 100).toFixed(2)
    const priceCurrencies = marketplaceSellData.map(item => parseFloat(item.priceCurrency))
    const floor = Math.min(...priceCurrencies)
    const sumPriceCurrency = priceCurrencies.reduce((acc, curr) => acc + curr, 0)
    const uniqueChains = [...new Set(marketplaceItemData.map(item => item.chain.name))];
    const uniqueTags = [...new Set(marketplaceItemData.flatMap(item => item.tag.map(tag => tag.name)))];

    return {
      data: {
        _id: profileData._id ? profileData._id : null,
        name: profileData.name ? profileData.name : null,
        image: profileData.image ? profileData.image : null,
        imagebanner: profileData.marketplaceBanner ? profileData.marketplaceBanner : null,
        item: marketplaceItemData.length,
        chain: uniqueChains,
        category: uniqueTags,
        description: profileData.marketplaceDescription ? profileData.marketplaceDescription : null,
        floor: floor,
        volume: sumPriceCurrency,
        listed: listed.toString() + '%',
        address: profileData.address ? profileData.address : null,
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateMarketPlaceProfile = async (data: IUpdateMarketPlaceProfile) => {
  try {
    if (data.marketplaceBanner) {
      await checkUrlImage(data.marketplaceBanner.toString())
    }
    const dateTime = new Date().getTime()
    const result: any = await ProfileModel.findOneAndUpdate({
      _id: ObjectId(data.userId.toString()),
    }, {
      marketplaceBanner: data.marketplaceBanner,
      marketplaceDescription: data.marketplaceDescription,
      updatedAt: dateTime
    }, { new: true })

    return {
      data: {
        ...result._doc,
        message: `The update has been successfully implemented.`
      }
    }

  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  detailMarketPlaceProfile,
  updateMarketPlaceProfile
}