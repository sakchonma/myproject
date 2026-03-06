import {
  IGetFeeDetail,
  IQueryFee
} from "../types/fee"
import FeeModel from '../models/fee'

const getFeeDetail = async (data: IGetFeeDetail) => {
  try {
    const query: IQueryFee = {
      feature: data.feature,
      subService: data.subService,
      isActive: true
    }
    if (data.currency) {
      query.token = data.currency
    }

    const foundFee = await FeeModel.findOne(query)
      .select({
        fee: 1,
        minPrice: 1
      }).lean()

    return {
      data: foundFee ? {
        fee: foundFee.fee,
        minPrice: foundFee.minPrice
      } : {}
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  getFeeDetail
}