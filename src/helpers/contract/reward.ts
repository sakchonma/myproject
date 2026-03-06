

import Web3 from 'web3'
import {
  getTransactions,
  sendTransaction
} from "../../middlewares/sendTransaction"
import { contractsVote } from "../web3"
import contractTranModel from "../../models/contractTransaction"
import ProfileModel from "../../models/profile"
import {
  EVENT
} from "../../consts/contractTransaction"

const getContestUserParticipation = (
  contestId: string,
  address: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getContestUserParticipation = contractsVote
        .methods
        .getContestUserParticipation(contestId, address)
      const res = await getTransactions(_getContestUserParticipation, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const getContestUserReward = (
  contestId: string,
  address: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getContestUserReward = contractsVote
        .methods
        .getContestUserReward(contestId, address)
      const res = await getTransactions(_getContestUserReward, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const claimUserContestReward = (
  contestId: string,
  address: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const checkContractContest: any = await getContestUserReward(
        contestId,
        address
      )
      if ((+checkContractContest.userCommentReward + +checkContractContest.userVoteReward) > 0) {
        const _claimUserContestReward = contractsVote
          .methods
          .claimUserContestReward(contestId, address)
        const res: any = await sendTransaction(_claimUserContestReward, process.env.VOTE_ADDRESS)

        if (res) {
          if (res.status == true) {
            const profile = await ProfileModel.findOne({ address: address })
            const dateTime = new Date().getTime()
            const saveReward = new contractTranModel({
              txHash: res.transactionHash,
              address: address,
              profile: profile._id,
              event: EVENT[0],
              amount: (+checkContractContest.userCommentReward) + (+checkContractContest.userVoteReward),
              fee: Web3.utils.toWei((res.gasUsed * res.effectiveGasPrice).toString(), 'ether'),
              createdAt: dateTime,
              updatedAt: dateTime,
            })
            await saveReward.save()
          }
        }
        resolve(res)
      } else {
        resolve({ status: false })
      }
    } catch (err) {
      reject(err)
    }
  })
}

export {
  getContestUserReward,
  getContestUserParticipation,
  claimUserContestReward,
}