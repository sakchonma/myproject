import { getTransactions, sendTransaction } from "../../middlewares/sendTransaction"
import { contractsVote } from "../web3"

const getContestInfo = (
  contestId: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      // const newAmount = amount.map(amt => {
      //   return Web3.utils.toWei(amt.toString(), 'ether')
      // }) 
      const _getContestInfo = contractsVote
        .methods
        .getContestInfo(contestId)
      const res = await getTransactions(_getContestInfo, process.env.VOTE_ADDRESS)

      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const initContest = (
  contestId: string,
  startDate: number,
  endDate: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _initContest = contractsVote
        .methods
        .initContest(
          contestId,
          startDate,
          +endDate.toFixed(0)
        )
      const res = await sendTransaction(_initContest, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

const addContestEntry = (
  contestId: string,
  projectId: string,
  entryVotingReward: number,
  entryCommentReward: number,
  entryRewardPerVote: number,
  entryRewardPerComment: number,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _addContestEntry = contractsVote
        .methods
        .addContestEntry(contestId, projectId, entryVotingReward, entryCommentReward, entryRewardPerVote, entryRewardPerComment)
      const res = await sendTransaction(_addContestEntry, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

const adjustContest = (
  contestId: string,
  startDate: number,
  endDate: number
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _adjustContest = contractsVote
        .methods
        .adjustContest(
          contestId,
          startDate,
          +endDate.toFixed(0)
        )
      const res = await sendTransaction(_adjustContest, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(false)
    }
  })
}

export {
  getContestInfo,
  initContest,
  addContestEntry,
  adjustContest
}