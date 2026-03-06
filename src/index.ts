'use strict';

import dotenv from 'dotenv'
dotenv.config() // Load Env variables
require('ssl-root-cas').inject()
import path from 'path'
import fileUpload from "express-fileupload"
import express from 'express'
// import swaggerUi from 'swagger-ui-express'
// import postmanToSwagger from 'post-collection-to-yaml';
import Agendash from 'agendash2'
import YAML from 'yamljs'
import helmet from 'helmet'
import bodyParser from 'body-parser'
import cookieParser from 'cookie-parser'
import routes from './routes'
import MongooseController from './configs/db'
import errorHandler from './middlewares/errorHandler'
import health from './middlewares/health'
import calculateVote from "./jobs/calculateVote"
import calculateReward from "./jobs/calculateReward"
import calculateRating from "./jobs/calculateRating"
import closeBanner from "./jobs/closeBanner"
import summaryProjectMarketing from "./jobs/marketingSummary"
import fetchTwitter from "./jobs/fetchTwitter"
import fetchGoogle from "./jobs/fetchGoogle"
import summaryProjectOfficial from "./jobs/officialSummary"
import updateReward from "./jobs/updateReward"
import updateTransactionToken from "./jobs/updateTransactionToken"
import fetchProjectPrice from "./jobs/fetchProjectPrice"
import { EventEmitter } from 'events';
import { IPoolType } from "./types/jobs"
import { jobTransaction as jobTransactionTest } from "./helpers/transactionToken"
import fetchPageSpeedInsight from './jobs/fetchPageSpeedInsight';
import summaryProduct from './jobs/productSummary';
import calculateRank from './jobs/calculateRank';
import { updateEventOnSmartContract, jobCheckBlogReward } from "./helpers/blog"
import { prerequisite } from './helpers/prerequisite'
import {
  loggerInfoService,
  loggerErrorService
} from './middlewares/log'
import {
  discordPostman,
} from './helpers/discordbot'
// import { uploadToNextCloudByTable } from "./helpers/tranferFileFromS3"

const PORT = process.env.PORT || 8089
const app = express()
app.use(cookieParser())
app.use(helmet())
app.use(bodyParser.json({ limit: "50mb" }))
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true, parameterLimit: 50000 }))
app.set('trust proxy', true)
app.use(fileUpload({
  limits: { fileSize: 50 * 1024 * 1024 * 1024 * 1024 },
}))
//Controllers init
const mongooseController = new MongooseController(app)

mongooseController.connect(async (err: any, result: any) => {
  if (err) throw err.message

  try {
    const db = result.db
    const agenda = result.agenda;
    const connection = db.connection;
    const agendaEnv = process.env.AGENDA || null
    if (agendaEnv == "1") {
      await connection.db.collection("jobs", async function (err, collection) {
        var result = await collection.deleteMany({
          name: {
            $nin: ["CALCULATE-VOTE"]
          }
        })
        loggerInfoService(`CLEAR JOB DONE { deletedCount: ${result.deletedCount} } `, 'JOBS')
      })
      const emitter = new EventEmitter()
      emitter.on("CREATE_VOTE", async (data: IPoolType) => {
        var job = agenda.create("CALCULATE-VOTE", data)
        job.schedule(data.date_tigger)
        await job.save()
      })
      app.use('/dash', Agendash(agenda))
      agenda.on("ready", () => {
        agenda.start()
      })
    }
    // When successfully connected
    db.connection.on('connected', () => loggerErrorService("Server api connected to MongoDB !", "MONGODB"))

    // If the connection throws an error
    db.connection.on('error', (err: any) => {
      console.log("Server api MongoDB Error")
      console.log(err)
      loggerErrorService("Server api MongoDB Error" + err, "MONGODB")
    })

    // When the connection is disconnected
    db.connection.on('disconnected', () => loggerErrorService("Server api disconnected from MongoDB !", "MONGODB"))
    if (process.env.PORT.toString() != '8089') {
      // const fileIn = '../UpOnly.postman_collection.json';
      // const fileOut = '../swagger.yaml';
      // const stringInput = path.join(__dirname, fileIn)
      // const stringOutput = path.join(__dirname, fileOut)
      // await postmanToSwagger.convert(stringInput, stringOutput)
      discordPostman()
    }
    // const swaggerDocument = YAML.load('./swagger.yaml')
    // app.use('/swagger', swaggerUi.serve, swaggerUi.setup(swaggerDocument))
    // Loading Routes
    app.use('/api', routes)
    // error handler
    app.use(errorHandler)
    // Start server 
    const server = app.listen(PORT, async () => {
      if (process.env.SERVER == "1") {
        prerequisite()
      }
      if (agendaEnv == "1") {
        calculateVote(agenda)
        calculateReward(agenda)
        calculateRating(agenda)
        closeBanner(agenda)
        fetchTwitter(agenda)
        summaryProjectMarketing(agenda)
        updateReward(agenda)
        updateTransactionToken(agenda)
        fetchProjectPrice(agenda)
        fetchGoogle(agenda)
        summaryProjectOfficial(agenda)
        fetchPageSpeedInsight(agenda)
        summaryProduct(agenda)
        calculateRank(agenda)
      }
      // Health check
      // await jobTransactionTest()
      app.use('/healthzcheck', health)
      console.log("Server api is ready on!!")
    })

  } catch (error) {
    console.log(error)
  }
})