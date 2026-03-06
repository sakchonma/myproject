import { getTransactions, sendTransaction } from "../../middlewares/sendTransaction"
import { contractsVote } from "../web3"

const voteForContestEntry = (
  contestId: string,
  projectId: string,
  userAddress: string,
  scores: number,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _voteForContestEntry = contractsVote
        .methods
        .voteForContestEntry(contestId, projectId, userAddress, scores)
      const res: any = await sendTransaction(_voteForContestEntry, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const getVoteInfo = (
  contestId: string,
  projectId: string,
  userAddress: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _getVoteInfo = contractsVote
        .methods
        .getVoteInfo(contestId, projectId, userAddress)
      const res = getTransactions(_getVoteInfo, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

export {
  voteForContestEntry,
  getVoteInfo
}