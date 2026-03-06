import {
  checkTypeSocial,
  checkTags,
  checkOnChain,
  checkApprove,
  checkExchange,
  checkPosition,
  checkStatusProject,
} from "../utils/project/projectTemp"

const validateData = async (data: any) => {
  if (!await checkTypeSocial(data.contacts)) {
    throw `TypeSocial is wrong`
  }
  if (!await checkTags(data.tags)) {
    throw `Tags is wrong`
  }
  if (!await checkOnChain(data.onChain)) {
    throw `onChain is wrong`
  }
  if (!await checkApprove(data.statusApprove)) {
    throw `statusApprove is wrong`
  }
  if (!await checkExchange(data.exchange)) {
    throw `exchange is wrong`
  }
  if (!await checkPosition(data.position)) {
    throw `Position is wrong`
  }
  if (!await checkStatusProject(data.statusProject)) {
    throw `Status Project is wrong`
  }
}

export {
  validateData
}