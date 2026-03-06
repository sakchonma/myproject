import HistoryPaymentModel from "../../../models/lendingHistoryPayment"
import AgreementModel from "../../../models/lendingAgreement"
import {
  IForeclose
} from "../../../types/lending"

import {
  SC_STATUS
} from "../../../consts/lending"

import {
  getForecloseEvent
} from "../../../helpers/lending"

const foreclose = async (data: IForeclose) => {
  try {
    // Verify agreement is exists?
    const foundAgreement = await AgreementModel.findOne({
      _id: data.agreement,
      $or: [{
        to: data.userId
      }, {
        creator: data.userId
      }]
    })
      .populate({
        path: 'collateral',
        select: '_id creator'
      })
      .select({
        isDefaultOnLoan: 1,
        collateral: 1,
        creator: 1
      }).lean()

    // Not found
    if (!foundAgreement) {
      throw `The agreement is not found!`
    }

    // Verify collateral owner.
    if (foundAgreement.collateral.creator.toString() === data.userId.toString()) {
      throw `You can't foreclose this agreement!`
    }

    // Default on loan.
    if (!foundAgreement.isDefaultOnLoan) {
      throw `The lender couldn't foreclose the loan collateral.`
    }

    // Update agreement
    await AgreementModel.updateOne({ _id: data.agreement }, {
      isPaymentProcessing: true,
    })
    // Get Foreclose Id
    const foundForecloseEventId = await getForecloseEvent()
    // Create payment history
    await HistoryPaymentModel.create({
      agreementId: data.agreement,
      txHash: data.txHash,
      status: SC_STATUS.Pending,
      event: foundForecloseEventId,
      paidInstallment: null
    })
    return {
      data: {
        message: `Thank you for the information. The system will take some time for a transaction to be confirmed.`
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  foreclose
}
