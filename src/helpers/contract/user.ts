import { sendTransaction } from "../../middlewares/sendTransaction"
import { contractsVote } from "../web3"

const addUser = (
  userAddress: string,
  role: number,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _addUser = contractsVote
        .methods
        .addUser(userAddress, role)
      const res = await sendTransaction(_addUser, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

const verifyUser = (
  address: string,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _verifyUser = contractsVote
        .methods
        .verifyUser(address)
      const res = await sendTransaction(_verifyUser, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      resolve(err)
    }
  })
}

const updateUserRole = (
  userAddress: string,
  role: number,
) => {
  return new Promise(async (resolve, reject) => {
    try {
      const _updateUserRole = contractsVote
        .methods
        .updateUserRole(userAddress, role)
      const res = await sendTransaction(_updateUserRole, process.env.VOTE_ADDRESS)
      resolve(res)
    } catch (err) {
      reject(err)
    }
  })
}

export {
  addUser,
  updateUserRole,
  verifyUser
}