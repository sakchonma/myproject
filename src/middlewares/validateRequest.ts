import * as _ from 'lodash'
export default async (req, next, schema) => {
  try {
    if (req.body.data) {
      const options = {
        abortEarly: false, // include all errors
        allowUnknown: true, // ignore unknown props
        stripUnknown: true // remove unknown props
      }
      const value = await schema.validateAsync(req.body.data, options)
      await newlineTransformation(req.body.data)

      req.body = value
      next()
    } else {
      next(`Validation error: undefined`)
    }
  } catch (error: any) {
    next(`Validation error: ${error.details.map(x => x.message).join(', ')}`)
  }
}

const keysToBeReplaced = {
  email: true,
  address: true,
  signature: true
  // Other keys go here...
}

/**
 * @description All unicode line break characters
 * \r - (\x0D) - \n] - a carriage return (CR)
 * \n - (\x0A) - a line feed character (LF)
 * \x0B - a line tabulation (LT)
 * \x0C - form feed (FF)
 * \u0085 - next line (NEL)
 * \u2028 - line separator (LS)
 * \u2029 - paragraph separator (PS)
 */
const replaceNewlines = (str: string, newSubstr?: string) => {
  if (!newSubstr) {
    newSubstr = ''
  }
  return str.replace(/[\r\n\x0B\x0C\u0085\u2028\u2029]+/g, newSubstr).trim()
}

const newlineTransformation = (req: any) => {
  if (typeof req === 'object') {
    for (const path in keysToBeReplaced) {
      if (_.has(req, path)) {
        let val = _.get(req, path)
        if (val && typeof val === 'string') {
          val = replaceNewlines(val, ' ')
          _.set(req, path, val)
        }
      }
    }
    return req
  } else {
    return req
  }
}