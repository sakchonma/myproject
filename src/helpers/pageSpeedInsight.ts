import axios from "axios"
export const getPageSpeedInsight = async (webUrl: String) => {
  const params = {
    url: webUrl,
    key: process.env.GOOGLE_PAGE_SPEED_INSIGHT_KEY,
  }
  const url: string =
    `https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed?category=BEST_PRACTICES&category=ACCESSIBILITY&category=PERFORMANCE&category=PWA&category=SEO`
  return await axios
    .get(url, { params })
    .then((resp: any) => {
      const result = resp.data
      return result
    })
    .catch((error) => {
      return null
    })
}