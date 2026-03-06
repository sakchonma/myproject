import Discord from 'discord.js'
import path from 'path'

export const webhookChannelPostman = (massage) => {
  try {
    const logamr = new Discord.WebhookClient({
      id: "1209423080036892682",
      token: 'LOy1zFwXmwt2ms6Em8KntSxlQni6ScfKxbWDyBGRv-QaeVaCVbU3HrmwR_CJVlldfDMo'
    })
    logamr.send(massage)
  } catch (error) {
    throw error
  }
}

export const discordPostman = () => {
  const fileIn = '../../UpOnly.postman_collection.json';
  const stringInput = path.join(__dirname, fileIn)
  const getdate = new Date()
  const text = '(' +
    (getdate.getHours() < 10 ? '0' + getdate.getHours() : getdate.getHours()) + ':' +
    (getdate.getMinutes() < 10 ? '0' + getdate.getMinutes() : getdate.getMinutes()) + ':' +
    (getdate.getSeconds() < 10 ? '0' + getdate.getSeconds() : getdate.getSeconds()) + ') ' +
    'PORT: ' + process.env.PORT.toString()

  webhookChannelPostman({
    "embeds": [
      {
        "title": text,
        "color": 2555648
      },
    ]
  })
  webhookChannelPostman({
    files: [{
      attachment: stringInput,
      name: 'UpOnly.postman_collection.json'
    }]
  })
}