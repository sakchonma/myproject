import { getTransactions, sendTransaction } from "../../middlewares/sendTransaction"
import { contractsVote } from "../web3"

const commentForContestEntry = (
  contestId: string,
  projectId: string,
  userAddress: string,
  message: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _commentForContestEntry = contractsVote
        .methods
        .commentForContestEntry(contestId, projectId, userAddress, message)
      const res: any = await sendTransaction(_commentForContestEntry, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getCommentInfo = (
  contestId: string,
  projectId: string,
  userAddress: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getCommentInfo = contractsVote
        .methods
        .getCommentInfo(contestId, projectId, userAddress)
      const res = getTransactions(_getCommentInfo, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

export {
  commentForContestEntry,
  getCommentInfo
}