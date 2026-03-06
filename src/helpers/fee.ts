import FeeModel from "../models/fee"
import {
  getPriceFeesPercentage,
  getGachaponFees
} from '../helpers/contract/gacha'
import {
  getDonateFeeRate,
  getPayFeeRate
} from '../helpers/contract/blog'

const initialGacha = async () => {
  try {
    //Get env gacha
    if (!process.env.GACHAPON_ADDRESS) {
      return false
    }

    //Get price fee percentage from smartcontract
    const priceFeesPercentage = await getPriceFeesPercentage()

    //Update to Fee model
    await FeeModel.findOneAndUpdate({
      feature: 'Gacha',
      subService: 'priceFeesPercentage'
    }, {
      fee: priceFeesPercentage,
      updatedAt: new Date()
    }, { upsert: true, setDefaultsOnInsert: true })

    // //Get gachapon fees from smartcontract
    const gachaponFees = await getGachaponFees()
    //Update to Fee model
    await FeeModel.findOneAndUpdate({
      feature: 'Gacha',
      subService: 'spin'
    }, {
      fee: gachaponFees,
      updatedAt: new Date()
    }, { upsert: true, setDefaultsOnInsert: true })

  }
  catch {
    return false
  }
}

const initialBlog = async () => {
  try {
    //Get env blog
    if (!process.env.BLOGING_ADDRESS) {
      return false
    }

    //Get donate fee rate from smartcontract
    const donatefeeRate = await getDonateFeeRate()

    //Update to Fee model
    await FeeModel.findOneAndUpdate({
      feature: 'Blog',
      subService: 'donateFeeRate'
    }, {
      fee: donatefeeRate,
      updatedAt: new Date()
    }, { upsert: true, setDefaultsOnInsert: true })

    //Get pay fee rate from smartcontract
    const payFeeRate = await getPayFeeRate()

    //Update to Fee model
    await FeeModel.findOneAndUpdate({
      feature: 'Blog',
      subService: 'payFeeRate'
    }, {
      fee: payFeeRate,
      updatedAt: new Date()
    }, { upsert: true, setDefaultsOnInsert: true })

  }
  catch {
    return false
  }
}

export {
  initialGacha,
  initialBlog
}
