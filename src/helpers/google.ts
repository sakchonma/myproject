import axios from "axios"
export const getTotalSearchResult = async (keyword: String) => {
  const params = {
    key: process.env.GOOGLE_API_KEY,
    cx: process.env.CX_GOOGLE_API_KEY,
    q: keyword
  }
  const url: string =
    `https://www.googleapis.com/customsearch/v1`
  return await axios
    .get(url, { params })
    .then((resp: any) => {
      const result = resp.data.searchInformation.totalResults
      return result
    })
    .catch((error) => {
      return 0
    })
}