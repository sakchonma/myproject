import redis from "ioredis"
const {
  promisify
} = require("util")
const redisClient = new redis(
  {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT)
  }
) // default port 6379
// {
//   host: process.env.REDIS_HOST,
//   port: parseInt(process.env.REDIS_PORT)
// }
redisClient.on("error", function (err) {
  // redisClient.end(true)
  console.log('====== redis connection error');
})

export {
  redisClient,
  promisify
}