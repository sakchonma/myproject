import { getTransactions, sendTransaction } from "../../middlewares/sendTransaction"
import { contractsPackage } from "../web3"
import Web3 from "web3"

const getContestPackageDistribution = (
  contestId: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getContestPackageDistribution = contractsPackage
        .methods
        .getContestPackageDistribution(
          contestId,
        )
      const res = await getTransactions(_getContestPackageDistribution, process.env.PACKAGE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

const approvePackage = (
  packageId: string,
  contestId: string,
  projectId: string,
  userAddress: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _approvePackage = contractsPackage
        .methods
        .approvePackage(packageId, contestId, projectId, userAddress)
      const res = await sendTransaction(_approvePackage, process.env.PACKAGE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

const createPackageInContact = (
  packageId: string,
  votePortion: number,
  commentPortion: number,
  stakePortion: number,
  adminPortion: number,
  baseRewardPerVot: number,
  baseRewardPerComment: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const votePortionWei =  Web3.utils.toWei(votePortion.toString(), 'ether')
      const commentPortionWei =  Web3.utils.toWei(commentPortion.toString(), 'ether')
      const stakePortionWei =  Web3.utils.toWei(stakePortion.toString(), 'ether')
      const adminPortionWei =  Web3.utils.toWei(adminPortion.toString(), 'ether')
      const baseRewardPerVotWei =  Web3.utils.toWei(baseRewardPerComment.toString(), 'ether')
      const baseRewardPerCommentWei =  Web3.utils.toWei(baseRewardPerVot.toString(), 'ether')
      const _createPackage = contractsPackage
        .methods
        .createPackage(packageId, votePortionWei, commentPortionWei, stakePortionWei, adminPortionWei, baseRewardPerVotWei, baseRewardPerCommentWei)
      const res = await sendTransaction(_createPackage, process.env.PACKAGE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

const updatePackageInContract = (
  packageId: string,
  votePortion: number,
  commentPortion: number,
  stakePortion: number,
  adminPortion: number,
  baseRewardPerVot: number,
  baseRewardPerComment: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const votePortionWei =  Web3.utils.toWei(votePortion.toString(), 'ether')
      const commentPortionWei =  Web3.utils.toWei(commentPortion.toString(), 'ether')
      const stakePortionWei =  Web3.utils.toWei(stakePortion.toString(), 'ether')
      const adminPortionWei =  Web3.utils.toWei(adminPortion.toString(), 'ether')
      const baseRewardPerVotWei =  Web3.utils.toWei(baseRewardPerComment.toString(), 'ether')
      const baseRewardPerCommentWei =  Web3.utils.toWei(baseRewardPerVot.toString(), 'ether')
      const _updatePackage = contractsPackage
        .methods
        .updatePackage(packageId, votePortionWei, commentPortionWei, stakePortionWei, adminPortionWei, baseRewardPerVotWei, baseRewardPerCommentWei)
      const res = await sendTransaction(_updatePackage, process.env.PACKAGE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

export {
  getContestPackageDistribution,
  approvePackage,
  createPackageInContact,
  updatePackageInContract
}