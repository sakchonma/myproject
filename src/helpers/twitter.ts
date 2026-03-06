import axios from "axios"
import {
  FETCH_TYPE
} from "../consts/twitter"
export const getUserLookupApi = async (username: String) => {
  const opts = {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.TWITTER_API_KEY}`
    },
  }
  const url: string =
    `https://api.twitter.com/2/users/by/username/${username}?user.fields=public_metrics,created_at,pinned_tweet_id`
  return await axios
    .get(url, opts)
    .then((resp: any) => {
      const result = resp.data.data.public_metrics
      return {
        totalFollower: result.followers_count,
        totalFollowing: result.following_count,
        totalTweet: result.tweet_count,
        totalListed: result.listed_count
      }
    })
    .catch(() => {
      return {
        totalFollower: 0,
        totalFollowing: 0,
        totalTweet: 0,
        totalListed: 0
      }
    })
}

export const getTotalTweetRecentApi = async (username: String, period: String) => {
  const opts = {
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.TWITTER_API_KEY}`
    },
  }
  const url: string =
    `https://api.twitter.com/2/tweets/counts/recent?query=${username}&granularity=${period}`
  return await axios
    .get(url, opts)
    .then((resp: any) => {
      const result = resp.data
      return {
        recentRelated: result.data,
        totalRecentRelated: result.meta.total_tweet_count
      }
    })
    .catch(() => {
      return {
        recentRelated: [],
        totalRecentRelated: 0
      }
    })
}