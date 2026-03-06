const mongoose = require('mongoose')
const util = require('util')

import { redisClient } from "./redisClient"

const client = redisClient;

client.hget = util.promisify(client.hget)

mongoose.Query.prototype.cache = function (options: any = {}) {
  this.useCache = true;
  this.hashKey = JSON.stringify(options.key || this.mongooseCollection.name)
  this.expire = options.expire || 60
  return this;
}

const exec = mongoose.Query.prototype.exec;

mongoose.Query.prototype.exec = async function () {

  if (!this.useCache) {
    return exec.apply(this)
  }
  const key = JSON.stringify(Object.assign({}, this.getQuery(), {
    collection: this.mongooseCollection.name
  }))

  const cacheValue: any = await client.hget(this.hashKey, key)
  if (cacheValue) {
    const doc = JSON.parse(cacheValue)

    const array = Array.isArray(doc)
      ? doc.map(d => new this.model(d))
      : new this.model(doc)

    return array
  }

  const result = await exec.apply(this)

  if (result != null || (Array.isArray(result) && result.length > 0)) {
    client.hset(this.hashKey, key, JSON.stringify(result))
    if (this.expire != 'not') {
      client.expire(this.hashKey, this.expire)
    }
  }

  return result
}

const clearRedis = () => {
  client.flushdb(function (err, succeeded) {
    console.log("clear cacheRedis:", succeeded) // will be true if successfull
  })
}

const clearHash = (hashKey) => {
  client.del(JSON.stringify(hashKey))
}

export {
  clearRedis,
  clearHash
}