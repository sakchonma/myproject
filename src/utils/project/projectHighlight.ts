import {
  getPriceFromRadis,
} from "../../helpers/exchange"
import {
  FIXED
} from "../../consts/project"

export const setProjectHighlight = async (data?: any) => {
  if (!data) {
    return []
  }
  let projects = []
  for (let index = 0; index < data.length; index++) {
    let dataExchange: any = {}
    if (data[index].project) {
      if (data[index].project.exchange.length) {
        dataExchange = await getPriceFromRadis({
          projectId: data[index].project._id,
          name: data[index].project.nameToken
        })
      }
      projects.push({
        _id: data[index].project._id,
        name: data[index].project.name,
        nameToken: data[index].project.nameToken,
        addressToken: data[index].project.addressToken,
        view: data[index].project.view,
        rating: data[index].project.rating,
        countVoting: data[index].project.countVoting,
        icon: data[index].project.icon,
        onChain: data[index].project.onChain,
        exchange: data[index].project.exchange,
        change24Percent: data[index].project.exchange.length ? dataExchange ? (dataExchange.changeRate).toFixed(FIXED) : 0 : 0,
        change24: data[index].project.exchange.length ? dataExchange ? (dataExchange.changePrice).toFixed(FIXED) : 0 : 0,
        marketCap: data[index].project.exchange.length ? dataExchange ? (dataExchange.last * data[index].project.supply).toFixed(FIXED) : 0 : 0,
        price: data[index].project.exchange.length ? dataExchange ? (dataExchange.last).toFixed(FIXED) : 0 : 0,
        tags: data[index].project.tags,
        startDate: (new Date(data[index].project.startDate)).getTime(),
        statusApprove: data[index].project.statusApprove,
      })
    }
  }
  return projects
}
