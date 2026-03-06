import HistoryPaymentModel from "../../../models/lendingHistoryPayment"
import AgreementModel from "../../../models/lendingAgreement"
import {
  IPayInterest
} from "../../../types/lending"

import {
  SC_STATUS
} from "../../../consts/lending"

import {
  getPayInterestEvent
} from "../../../helpers/lending"

const payInterest = async (data: IPayInterest) => {
  try {
    // Verify agreement is exists?
    const foundAgreement = await AgreementModel.findOne({ _id: data.agreement, scCreate: SC_STATUS.Success })
      .populate({
        path: 'collateral',
        select: '_id creator'
      })
      .select({
        scCancel: 1,
        scAccept: 1,
        isDefaultOnLoan: 1,
        isFullRepayment: 1,
        collateral: 1
      }).lean()

    // Not found
    if (!foundAgreement) {
      throw `The agreement is not found!`
    }

    // Verify collateral owner.
    if (foundAgreement.collateral.creator.toString() !== data.userId.toString()) {
      throw `You're not the owner of this collateral!`
    }

    // Already canceled.
    if (foundAgreement.scCancel === SC_STATUS.Success) {
      throw `The agreement was canceled.`
    }

    // Agreement has not yet been agreed.
    if (foundAgreement.scAccept !== SC_STATUS.Success) {
      throw `An agreement has not yet been agreed.`
    }

    // Default on loan.
    if (foundAgreement.isDefaultOnLoan) {
      throw `Borrower defaults on a loan.`
    }

    // A loan has been settled.
    if (foundAgreement.isFullRepayment) {
      throw `A loan has been settled.`
    }

    // Update agreement
    await AgreementModel.findOneAndUpdate({ _id: data.agreement }, {
      isPaymentProcessing: true,

    })
    // Get PayInterestId
    const foundPayInterestEventId = await getPayInterestEvent()
    // Create payment history
    await HistoryPaymentModel.create({
      agreementId: data.agreement,
      txHash: data.txHash,
      status: SC_STATUS.Pending,
      event: foundPayInterestEventId,
      paidInstallment: data.paidInstallment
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
  payInterest
}
