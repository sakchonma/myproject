import {
  ONCHAIN,
  SOCIALTYPE,
  TAGS,
  STATUSAPPROVE,
  EXCHANGETYPE,
  SORTLISTTYPE,
  POSITIONTYPE,
  STATUSPROJECT
} from "../../consts/project"
import ProjectHighlightModel from "../../models/projectHighlight"
import {
  checkLinkUrl,
  checkUrlImage
} from "../../helpers/validateFunction"

export const checkTypeSocial = async (data: any) => {
  if (!data) {
    return true
  }
  for (let index = 0; index < data.length; index++) {
    let typeSocial = 0
    if (data[index].socialType) {
      typeSocial = SOCIALTYPE.findIndex((socialType: any) => {
        return socialType.toString() === data[index].socialType.toString()
      })
      if (typeSocial < 0) {
        return false
      }
    }
  }
  return true
}

export const checkTags = async (data?: Array<String>) => {
  if (!data) {
    return true
  }
  for (let index = 0; index < data.length; index++) {
    let tags = 0
    if (data[index]) {
      tags = TAGS.findIndex((tag: any) => {
        return tag.toString() === data[index].toString()
      })
      if (tags < 0) {
        return false
      }
    }
  }
  return true
}

export const checkOnChain = async (onChain: String) => {
  if (!onChain) {
    return true
  }
  let indexOnChain = 0
  if (onChain) {
    indexOnChain = ONCHAIN.findIndex((chain: any) => {
      return chain.toString() === onChain.toString()
    })
    if (indexOnChain < 0) {
      return false
    }
  }
  return true
}

export const checkApprove = async (status: String) => {
  if (!status) {
    return true
  }
  let indexStatus = 0
  if (status) {
    indexStatus = STATUSAPPROVE.findIndex((approve: any) => {
      return approve.toString() === status.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}

export const checkExchange = async (exhange) => {
  if (!exhange) {
    return true
  }
  let indexexhange = 0
  if (exhange.length) {
    for (let index = 0; index < exhange.length; index++) {
      indexexhange = EXCHANGETYPE.findIndex((exchangeCheck: any) => {
        return exchangeCheck.toString() === exhange[index].status.toString()
      })
      if (indexexhange < 0) {
        return false
      }
    }
  }
  return true
}

export const checkPosition = async (position) => {
  if (!position) {
    return false
  }
  const positionIndex = POSITIONTYPE.findIndex((postype: String) => postype == position)
  if (positionIndex > -1) {
    return true
  }
  return false
}

export const checkPositionAdmin = async (position) => {
  if (!position) {
    return true
  }
  const positionIndex = POSITIONTYPE.findIndex((postype: String) => postype == position)
  if (positionIndex > -1) {
    return true
  }
  return false
}

export const checkSortList = async (sortList: String) => {
  if (!sortList) {
    return true
  }
  let indexsortList = 0
  if (sortList) {
    indexsortList = SORTLISTTYPE.findIndex((sortFind: any) => {
      return sortFind.toString() === sortList.toString()
    })
    if (indexsortList < 0) {
      return false
    }
  }
  return true
}

export const checkStatusProject = async (statusProject: String) => {
  if (!statusProject) {
    return true
  }
  let indexStatus = 0
  if (statusProject) {
    indexStatus = STATUSPROJECT.findIndex((status: any) => {
      return status.toString() === statusProject.toString()
    })
    if (indexStatus < 0) {
      return false
    }
  }
  return true
}

export const setRoadmap = async (data?: any) => {
  if (!data) {
    return []
  }
  let roadmap = []
  for (let index = 0; index < data.length; index++) {
    roadmap.push({
      _id: data[index]._id,
      title: data[index].title,
      description: data[index].description,
      header: data[index].header,
      roadmap: data[index].roadmap,
      index: data[index].index,
      isSuccess: data[index].isSuccess,
      startDate: (new Date(data[index].startDate)).getTime(),
      statusApprove: data[index].statusApprove,
      wantDelete: data[index].wantDelete,
    })
  }
  return roadmap
}

export const setProject = async (data?: any) => {
  if (!data) {
    return []
  }
  let projects = []
  const highlightData = await ProjectHighlightModel.find({})
  for (let index = 0; index < data.length; index++) {
    let isHighlight = false
    if (data[index].project) {
      const indexHighlight = highlightData.findIndex((highlight: any) => {
        return highlight.project.toString() === data[index].project.toString()
      })
      if (indexHighlight >= 0) {
        isHighlight = true
      }
    }
    projects.push({
      _id: data[index]._id,
      name: data[index].name,
      nameToken: data[index].nameToken,
      addressToken: data[index].addressToken,
      icon: data[index].icon,
      onChain: data[index].onChainId ? data[index].onChainId.name : data[index].onChain,
      tags: data[index].tags,
      supply: data[index].supply,
      maxSupply: data[index].maxSupply,
      totalSupply: data[index].totalSupply,
      exchange: data[index].exchange,
      project: data[index].project,
      startDate: (new Date(data[index].startDate)).getTime(),
      statusApprove: data[index].statusApprove,
      headerImg: data[index].headerImg ? data[index].headerImg : '',
      isHighlight: isHighlight,
      thumbnail: data[index].thumbnail ? data[index].thumbnail : '',
      statusProject: data[index].statusProject ? data[index].statusProject : '',
      isFreeToPlay: data[index].isFreeToPlay ? data[index].isFreeToPlay : false,
      onChainId: data[index].onChainId ? data[index].onChainId._id : '',
      imageChain: data[index].onChainId ? data[index].onChainId.image : '',
      fromFeature: data[index].fromFeature ? data[index].fromFeature : '',
      projectFromStatus: data[index].icoTemp ? data[index].icoTemp.projectFromStatus : '',
      //statusClaim
    })
  }
  return projects
}

export const setPartner = async (data?: any) => {
  if (!data) {
    return []
  }
  let partner = []
  for (let index = 0; index < data.length; index++) {
    partner.push({
      _id: data[index]._id,
      projectTemp: data[index].projectTemp,
      name: data[index].name,
      urlContract: data[index].urlContract,
      partner: data[index].partner,
      logo: data[index].logo,
      index: data[index].index,
      statusApprove: data[index].statusApprove,
      wantDelete: data[index].wantDelete,
    })
  }
  return partner
}

export const setArticle = async (data?: any) => {
  if (!data) {
    return []
  }
  let article = []
  for (let index = 0; index < data.length; index++) {
    article.push({
      _id: data[index]._id,
      title: data[index].title,
      detail: data[index].detail,
      link: data[index].link,
      index: data[index].index,
      article: data[index].article,
      imageUrl: data[index].imageUrl,
      startDate: (new Date(data[index].startDate)).getTime(),
      statusApprove: data[index].statusApprove,
      wantDelete: data[index].wantDelete,
    })
  }
  return article
}

export const setTeamAndAdvisor = async (data?: any) => {
  if (!data) {
    return []
  }
  let teamAndAdvisor = []
  for (let index = 0; index < data.length; index++) {
    teamAndAdvisor.push({
      _id: data[index]._id,
      projectTemp: data[index].projectTemp,
      name: data[index].name,
      profileImg: data[index].profileImg,
      teamAndAdvisor: data[index].teamAndAdvisor,
      position: data[index].position,
      contacts: data[index].contacts,
      index: data[index].index,
      statusApprove: data[index].statusApprove,
      wantDelete: data[index].wantDelete,
    })
  }
  return teamAndAdvisor
}

export const checkValidateFormat = async (icon: string, headerImg: string, thumbnail: string, verifyOwnerProject: string) => {
  await Promise.all([
    checkUrlImage(icon),
    headerImg && checkUrlImage(headerImg),
    thumbnail && checkUrlImage(thumbnail),
    checkUrlImage(verifyOwnerProject)
  ])
}