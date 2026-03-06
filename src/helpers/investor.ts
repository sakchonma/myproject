import {
  randomString
} from "./random"

import InvestorKeyModel from "../models/investorKey"

export const getUniqueInviteCode = async () => {
  let duplicated = true
  let codeInvite = null
  while (duplicated) {
    codeInvite = randomString(20)
    const foundDuplicate = await InvestorKeyModel.findOne({
      key: codeInvite
    }).select({ _id: 1 }).lean()
    if (!foundDuplicate) {
      duplicated = false
    }
  }
  return codeInvite
}