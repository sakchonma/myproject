import axios from "axios"
import {
  initialGacha,
  initialBlog
} from "./fee"

export const prerequisite = async () => {
  try {
    //Get gacha data from smartcontract
    await initialGacha()
    //Get blog data from smartcontract
    await initialBlog()
  } catch {
    return false
  }
}