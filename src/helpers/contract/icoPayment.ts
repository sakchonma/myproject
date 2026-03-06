import { sendTransaction } from "../../middlewares/sendTransaction"
import { contractsIcoPaymentService } from "../web3"
import Web3 from 'web3'

const approveICO = (
  _chainId: string,
  _addressTokenStableCoin: string,
  _initialTokenAddress: string,
  _totalBuyingLimit: number,
  _rate: number,
  _buyingLimit: number,
  _startDate: number,
  _endDate: number,
  _paidPortions: Array<number>,
  _projectOwner: string,
  _fees: number
) => {
  return new Promise(async (resolve, reject) => {
    try {

      const totalBuyingLimit = Web3.utils.toWei(_totalBuyingLimit.toString(), 'ether')
      const rate = Web3.utils.toWei((1 / _rate).toString(), 'ether')
      const buyingLimit = Web3.utils.toWei(_buyingLimit.toString(), 'ether')
      const fees = Web3.utils.toWei(_fees.toString(), 'ether')

      const _approveICO = contractsIcoPaymentService
        .methods
        .approveICO(
          _chainId,
          _addressTokenStableCoin,
          _initialTokenAddress,
          totalBuyingLimit,
          rate,
          buyingLimit,
          _startDate,
          _endDate,
          _paidPortions,
          _projectOwner,
          fees)
      const res: any = await sendTransaction(_approveICO, process.env.ICO_PAYMENT_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

export {
  approveICO
}