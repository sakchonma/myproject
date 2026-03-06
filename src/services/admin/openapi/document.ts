import DocumentModel from "../../../models/document"
import MainTopicModel from "../../../models/mainTopic"
import FeatureModel from "../../../models/feature"
import TopicModel from "../../../models/topic"
import ContentModel from "../../../models/content"
import {
  ICreateDocument,
  IUpdateDocument,
  ICreateMainTopic,
  IUpdateMainTopic,
  IDeleteMainTopic,
  IDeleteDocument,
  ICreateTopic,
  IUpdateTopic,
  IDeleteTopic,
  ICreateContent,
  IUpdateContent,
  IUpdateDocumentActive,
  IUpdateMainTopicActive,
  IUpdateTopicActive,
  IListDocument,
  IDetailDocumentTopic,
  ICreateSubTopic,
  IUpdateSubTopic
} from "../../../types/document"
import { prepareQuery } from "../../../helpers/query"
import {
  sanitizeString
} from "../../../helpers/validateFunction"
import { moveItem } from "../../../utils/array"
import mongoose from "mongoose"
import { type } from "os"
const ObjectId = mongoose.Types.ObjectId

const createDocument = async (data: ICreateDocument) => {
  try {
    //Find available feature.
    const featureData = await FeatureModel.findOne({ _id: data.feature }).lean()
    if (!featureData) {
      throw `The feature is not found.`
    }

    //Check whether the name is duplicated.
    const documentData = await DocumentModel.findOne({ name: { '$regex': new RegExp(`^${await prepareQuery(data.name)}$`), '$options': 'i' }, feature: data.feature }).lean()
    if (documentData) {
      throw `The document already exists.`
    }

    const dateTime = new Date().getTime()

    //Insert new document.
    const newDocument = new DocumentModel({
      name: data.name,
      feature: data.feature,
      index: data.index,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newDocument.save()

    return {
      data: {
        message: "Document was created successfully.",
        _id: newDocument._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateDocument = async (data: IUpdateDocument) => {
  try {

    //Is the document exist?
    const foundDocument = await DocumentModel.findOne({
      _id: data.documentId
    })
      .populate({
        path: 'feature',
        select: 'name'
      }).select({
        feature: 1
      }).lean()

    if (!foundDocument) {
      throw `The document is not found.`
    }

    //Check whether the name is duplicated.
    const documentData = await DocumentModel.findOne({
      name: { '$regex': new RegExp(`^${await prepareQuery(data.name)}$`), '$options': 'i' },
      feature: foundDocument.feature._id,
      _id: { $ne: data.documentId }
    }).lean()
    if (documentData) {
      throw `The document already exists.`
    }

    const dateTime = new Date().getTime()

    //Update document
    const resultUpdate: any = await DocumentModel.findOneAndUpdate({
      _id: data.documentId
    }, {
      name: data.name,
      index: data.index,
      updatedAt: dateTime
    }, {
      new: true
    })

    //If document is not found.
    if (!resultUpdate) {
      throw `The document is not found.`
    }

    // Fetch mainTopic data based on a specific document ID
    const mainTopicData = await MainTopicModel.find({ document: data.documentId }, { _id: 1, name: 1 }).lean();

    // Iterate over each mainTopic
    for (const mainTopic of mainTopicData) {
      const topicData = await TopicModel.find({ mainTopic: mainTopic._id }, { _id: 1, subTopic: 1, title: 1 }).lean();

      // Iterate over each topic
      for (const topic of topicData) {

        // Construct a reference string based on data from the document
        const sanitizedValues = await Promise.all([
          sanitizeString(foundDocument.feature.name),
          sanitizeString(resultUpdate.name),
          sanitizeString(mainTopic.name),
          sanitizeString(topic.title)
        ]);

        let refData = sanitizedValues.join('_');

        // Check if the topic has subtopics
        if (topic.subTopic.length > 0) {
          for (let index = 0; index < topic.subTopic.length; index++) {
            let refSubData = refData;
            const subTopicData = await TopicModel.findOne({ _id: topic.subTopic[index] }).select({ _id: 1, title: 1 }).lean();
            refSubData += `_${await sanitizeString(subTopicData.title)}`;

            // Update the subtopic's ref field in the TopicModel
            await TopicModel.findOneAndUpdate({ _id: subTopicData._id }, { ref: refSubData });
          }
        } else {

          // Update the topic's ref field in the TopicModel
          await TopicModel.findOneAndUpdate({ _id: topic._id }, { ref: refData });
        }
      }
    }

    return {
      data: {
        message: "Document was updated successfully.",
        _id: resultUpdate._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteDocument = async (data: IDeleteDocument) => {
  try {
    //Get the document with relative maintopics, toppics and subTopics
    const foundDocument = await DocumentModel.aggregate([{
      $match: {
        _id: ObjectId(data.documentId.toString())
      }
    },
    {
      $lookup: {
        from: "maintopics",
        let: { documentId: "$_id" },
        pipeline: [
          {
            $match: {
              $expr: { $eq: ["$document", "$$documentId"] },
            }
          },
          {
            $lookup: {
              from: "topics",
              localField: "_id",
              foreignField: "mainTopic",
              pipeline: [{
                $project: {
                  _id: 1,
                  subTopic: 1
                }
              }],
              as: "topicDetails"
            }
          }, {
            $project: {
              _id: 1,
              topicDetails: 1
            }
          }
        ],
        as: "maintopics"
      }
    },
    {
      $project: {
        _id: 1,
        maintopics: 1
      }
    }
    ])

    //Document is not found.
    if (foundDocument.length === 0) {
      throw `The document is not found.`
    }
    const document = foundDocument[0]

    //Initial array for storing id.
    let mainTopicId = []
    let topicId = []
    let allTopicId = []
    for (const mainTopic of document.maintopics) {
      mainTopicId.push(mainTopic._id)
      for (const topic of mainTopic.topicDetails) {
        allTopicId.push(topic._id, ...topic.subTopic)
        if (topic.subTopic.length > 0) {
          topicId.push(...topic.subTopic)
        } else {
          topicId.push(topic._id)
        }
      }
    }

    // Delete content
    await ContentModel.deleteMany({ topic: { $in: topicId } })
    // Delete topic
    await TopicModel.deleteMany({ _id: { $in: allTopicId } })
    // Delete mainTopic
    await MainTopicModel.deleteMany({ _id: { $in: mainTopicId } })
    // Delete document
    await DocumentModel.deleteOne({ _id: document._id })

    return {
      data: {
        message: "The document was deleted."
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createMainTopic = async (data: ICreateMainTopic) => {
  try {
    //Find the document.
    const documentData = await DocumentModel.findOne({ _id: ObjectId(data.documentId.toString()) }).lean()
    if (!documentData) {
      throw `The document is not found.`
    }

    //Is the name duplicated?
    const checkMainTopic = await MainTopicModel.findOne({ name: { '$regex': new RegExp(`^${await prepareQuery(data.name)}$`), '$options': 'i' }, document: ObjectId(data.documentId.toString()) }).lean()
    if (checkMainTopic) {
      throw `The main topic already exists.`
    }

    const dateTime = new Date().getTime()

    //Add main topic
    const newMainTopic = new MainTopicModel({
      document: data.documentId,
      name: data.name,
      index: data.index,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newMainTopic.save()

    return {
      data: {
        message: "Main topic was created successfully.",
        _id: newMainTopic._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateMainTopic = async (data: IUpdateMainTopic) => {
  try {

    // Is the main topic exist?
    const foundMainTopic = await MainTopicModel.findOne({ _id: data.mainTopicId })
      .populate({
        path: 'document',
        select: 'name feature',
        populate: [{
          path: 'feature',
          select: 'name'
        }
        ]
      })
      .select({
        document: 1
      })
      .lean()

    if (!foundMainTopic) {
      throw `The main topic is not found.`
    }

    //Is the name duplicated?
    const checkMainTopic = await MainTopicModel.findOne({
      name: { '$regex': new RegExp(`^${await prepareQuery(data.name)}$`), '$options': 'i' },
      document: foundMainTopic.document._id,
      _id: {
        $ne: data.mainTopicId
      }
    }).lean()
    if (checkMainTopic) {
      throw `The main topic already exists.`
    }

    const dateTime = new Date().getTime()

    //Update main topic.
    const resultUpdate: any = await MainTopicModel.findOneAndUpdate({
      _id: ObjectId(data.mainTopicId.toString())
    }, {
      name: data.name,
      document: foundMainTopic.document._id,
      index: data.index,
      updatedAt: dateTime
    }, {
      new: true
    })
    //The main topic doesn't exists.
    if (!resultUpdate) {
      throw `The main topic is not found.`
    }

    // Query documents from the 'TopicModel' collection where 'mainTopic' matches 'data.mainTopicId'
    const topicData = await TopicModel.find({ mainTopic: data.mainTopicId }, { _id: 1, subTopic: 1, title: 1 }).lean();

    // Iterate through each topic in the 'topicData' array
    for (const topic of topicData) {
      // Construct a reference string based on data from the document
      const sanitizedValues = await Promise.all([
        sanitizeString(foundMainTopic.document.feature.name),
        sanitizeString(foundMainTopic.document.name),
        sanitizeString(resultUpdate.name),
        sanitizeString(topic.title)
      ]);

      let refData = sanitizedValues.join('_');

      // Check if the current topic has subtopics
      if (topic.subTopic.length > 0) {
        for (let index = 0; index < topic.subTopic.length; index++) {
          let refSubData = refData;

          // Query subtopic information from the database
          const subTopicData = await TopicModel.findOne({ _id: topic.subTopic[index] }).select({ _id: 1, title: 1 }).lean();
          refSubData += `_${await sanitizeString(subTopicData.title)}`;

          // Update the 'ref' field of the subtopic in the database
          await TopicModel.findOneAndUpdate({ _id: subTopicData._id }, { ref: refSubData });
        }
      } else {
        // Update the 'ref' field of the current topic in the database
        await TopicModel.findOneAndUpdate({ _id: topic._id }, { ref: refData });
      }
    }

    return {
      data: {
        message: "Main topic was updated successfully.",
        _id: resultUpdate._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteMainTopic = async (data: IDeleteMainTopic) => {
  try {
    //Get the mainTopic with relative toppics and subTopics
    const foundMainTopic = await MainTopicModel.aggregate([{
      $match: {
        _id: ObjectId(data.mainTopicId.toString())
      }
    }, {
      $lookup: {
        from: "topics",
        localField: "_id",
        foreignField: "mainTopic",
        pipeline: [{
          $project: {
            _id: 1,
            subTopic: 1
          }
        }],
        as: "topics"
      }
    },
    {
      $project: {
        _id: 1,
        topics: 1
      }
    }
    ])

    //Main topic is not found.
    if (foundMainTopic.length === 0) {
      throw `The main topic is not found.`
    }
    const mainTopic = foundMainTopic[0]

    //Initial array for storing id.
    let topicId = []
    let allTopicId = []
    for (const topic of mainTopic.topics) {
      allTopicId.push(topic._id, ...topic.subTopic)
      if (topic.subTopic.length > 0) {
        topicId.push(...topic.subTopic)
      } else {
        topicId.push(topic._id)
      }
    }

    // Delete content
    await ContentModel.deleteMany({ topic: { $in: topicId } })
    // Delete topic
    await TopicModel.deleteMany({ _id: { $in: allTopicId } })
    // Delete mainTopic
    await MainTopicModel.deleteOne({ _id: data.mainTopicId })

    return {
      data: {
        message: "The main topic was deleted."
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createTopic = async (data: ICreateTopic) => {
  try {
    //Check whether it is a topic or a subtopic.
    if (data.mainTopicId) {
      const mainTopicData = await MainTopicModel.findOne({ _id: ObjectId(data.mainTopicId.toString()) }).lean()
      if (!mainTopicData) {
        throw `The Main topic is not found.`
      }
      //Is it a duplicate name?
      const topicData = await TopicModel.findOne({
        title: { $regex: new RegExp(`^${await prepareQuery(data.title)}$`, 'i') },
        mainTopic: ObjectId(data.mainTopicId.toString())
      }).lean();

      if (topicData) {
        throw `The Topic already exists.`
      }
    }

    const dateTime = new Date().getTime()
    //Add new topic.
    const newTopic = new TopicModel({
      title: data.title,
      mainTopic: data.mainTopicId,
      description: data.description,
      method: data.method,
      subTopic: [],
      index: data.index,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newTopic.save()

    return {
      data: {
        message: "The topic was created successfully.",
        _id: newTopic._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateTopic = async (data: IUpdateTopic) => {
  try {

    // Is the topic exist?
    const foundTopic = await TopicModel.findOne({
      _id: data.topicId
    }).populate({
      path: 'mainTopic',
      select: '_id name document',
      populate: [{
        path: 'document',
        select: '_id name feature',
        populate: [{
          path: 'feature',
          select: '_id name'
        }]
      }
      ]
    }).select({
      mainTopic: 1,
      subTopic: 1
    }).lean()

    if (!foundTopic) {
      throw `The topic is not found. `
    }

    //Is it a duplicate name? 
    const checkTopicData = await TopicModel.findOne({
      title: { '$regex': new RegExp(`^${await prepareQuery(data.title)}$`), '$options': 'i' },
      mainTopic: ObjectId(foundTopic.mainTopic._id.toString()),
      _id: { $ne: data.topicId }
    }).lean()
    if (checkTopicData) {
      throw `The Topic already exists.`
    }

    const dateTime = new Date().getTime()
    //Update topic
    const resultUpdate: any = await TopicModel.findOneAndUpdate({
      _id: ObjectId(data.topicId.toString())
    }, {
      title: data.title,
      description: data.description,
      method: data.method,
      index: data.index,
      updatedAt: dateTime
    }, {
      new: true
    })
    if (!resultUpdate) {
      throw `The Topic is not found.`
    }

    // Construct a reference string based on data from the document
    const sanitizedValues = await Promise.all([
      sanitizeString(foundTopic.mainTopic.document.feature.name),
      sanitizeString(foundTopic.mainTopic.document.name),
      sanitizeString(foundTopic.mainTopic.name),
      sanitizeString(data.title)
    ]);

    let refData = sanitizedValues.join('_');

    // Check if there are subtopics
    if (foundTopic.subTopic.length > 0) {
      for (let index = 0; index < foundTopic.subTopic.length; index++) {
        let refSubData = refData
        const subTopicData = await TopicModel.findOne({ _id: ObjectId(foundTopic.subTopic[index].toString()) }).lean()

        // Append the subtopic's title to the reference string
        refSubData += `_${await sanitizeString(subTopicData.title)}`;

        // Update the ref field of the subtopic document
        await TopicModel.findOneAndUpdate({ _id: subTopicData._id }, { ref: refSubData })
      }
    } else {
      // If there are no subtopics, sanitize and update the reference string for the main topic
      await TopicModel.findOneAndUpdate({ _id: resultUpdate._id }, { ref: refData });
    }

    return {
      data: {
        message: "The topic was updated successfully.",
        _id: resultUpdate._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const deleteTopic = async (data: IDeleteTopic) => {
  try {
    //Get the topic.
    const foundTopic = await TopicModel.findOne({
      _id: ObjectId(data.topicId.toString())
    }).select({
      _id: 1,
      subTopic: 1
    }).lean()

    //Topic is not found.
    if (!foundTopic) {
      throw `The topic is not found.`
    }

    let allTopicId = [foundTopic._id, ...foundTopic.subTopic]
    let contentTopicId = [foundTopic._id]
    if (foundTopic.subTopic.length > 0) {
      contentTopicId = foundTopic.subTopic
    }
    // Delete content
    await ContentModel.deleteMany({ topic: { $in: contentTopicId } })
    // Delete topic
    await TopicModel.deleteMany({ _id: { $in: allTopicId } })

    return {
      data: {
        message: "The topic was deleted."
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const createContent = async (data: ICreateContent) => {
  try {
    //Find topic
    let topicData = null
    topicData = await TopicModel.findOne({ _id: data.topicId }).lean()
    if (!topicData) {
      throw `The topic is not found.`
    }
    if (!topicData.mainTopic) {
      topicData = await TopicModel.findOne({ subTopic: data.topicId }).lean()
    }

    const checkContent = await ContentModel.findOne({ topic: data.topicId }).lean()
    if (checkContent) {
      throw `The topic already has content.`
    }

    if (data.content && Object.keys(data.content).length === 0) {
      throw `The content cannot create.`
    }

    const dateTime = new Date().getTime()

    //Create new content
    const newContent = new ContentModel({
      topic: data.topicId,
      content: data.content,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newContent.save()

    // Retrieve the main topic data from the MainTopicModel collection
    const mainTopicData = await MainTopicModel.findOne({ _id: topicData.mainTopic }).select({ _id: 1, name: 1, document: 1 }).lean();

    // Retrieve document data associated with the main topic and populate its 'feature' field
    const documentData = await DocumentModel.findOne({ _id: mainTopicData.document }).select({ _id: 1, name: 1, feature: 1 }).populate({
      path: 'feature',
      select: 'name'
    });

    const sanitizedValues = await Promise.all([
      sanitizeString(documentData.feature.name),
      sanitizeString(documentData.name),
      sanitizeString(mainTopicData.name),
      sanitizeString(topicData.title)
    ]);

    let refData = sanitizedValues.join('_');

    // Check if there are subtopics to process
    if (topicData.subTopic.length > 0) {
      for (let index = 0; index < topicData.subTopic.length; index++) {
        let refSubData = refData;
        // Retrieve subtopic data
        const subTopicData = await TopicModel.findOne({ _id: topicData.subTopic[index] }).select({ _id: 1, title: 1 }).lean();

        // Append subtopic title to the reference string
        refSubData += `_${await sanitizeString(subTopicData.title)}`;

        // Update the corresponding subtopic's 'TopicModel' document with the sanitized reference
        await TopicModel.findOneAndUpdate({ _id: subTopicData._id }, { ref: refSubData });
      }
    } else if (topicData.mainTopic) {
      // Update the ref field of the subtopic document
      await TopicModel.findOneAndUpdate({ _id: topicData._id }, { ref: refData });
    } else {
      // Handle a special case when neither subtopics nor a main topic is present
      const subTopicData = await TopicModel.findOne({ _id: data.topicId }).select({ _id: 1, title: 1 }).lean();
      refData += `_${await sanitizeString(subTopicData.title)}`;

      // Update the ref field of the subtopic document
      await TopicModel.findOneAndUpdate({ _id: subTopicData._id }, { ref: refData });
    }

    return {
      data: {
        message: "The content was created successfully.",
        _id: newContent._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateContent = async (data: IUpdateContent) => {
  try {

    const dateTime = new Date().getTime()
    //Update content by id
    const resultUpdate: any = await ContentModel.findOneAndUpdate({
      _id: ObjectId(data.contentId.toString())
    }, {
      content: data.content,
      updatedAt: dateTime
    }, {
      new: true
    })

    // If not found return error
    if (!resultUpdate) {
      throw `The contentId is wrong.`
    }

    return {
      data: {
        message: "The content was updated successfully.",
        _id: resultUpdate._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateDocumentActive = async (data: IUpdateDocumentActive) => {
  try {
    const dateTime = new Date().getTime()
    // Find and update the document
    const resultUpdate: any = await DocumentModel.findOneAndUpdate({
      // Query: Find by documentId
      _id: data.documentId
    }, {
      // Update: Set new values for active and updatedAt
      active: data.active,
      updatedAt: dateTime
    }, {
      new: true
    })
    // If no result was found, throw an error
    if (!resultUpdate) {
      throw `The document is not found.`
    }
    // Return a success response
    return {
      data: {
        message: "The document was updated successfully.",
        _id: resultUpdate._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateMainTopicActive = async (data: IUpdateMainTopicActive) => {
  try {
    const dateTime = new Date().getTime()
    // Find and update the main topic
    const resultUpdate: any = await MainTopicModel.findOneAndUpdate({
      // Query: Find by mainTopicId
      _id: data.mainTopicId
    }, {
      // Update: Set new values for active and updatedAt
      active: data.active,
      updatedAt: dateTime
    }, {
      new: true
    })
    // If no result was found, throw an error
    if (!resultUpdate) {
      throw `The main topic is not found.`
    }
    // Return a success response
    return {
      data: {
        message: "The main topic was updated successfully.",
        _id: resultUpdate._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateTopicActive = async (data: IUpdateTopicActive) => {
  try {
    // Query the TopicModel to get information about the topic based on data.topicId
    const checkTopic = await TopicModel.findOne({ _id: data.topicId }).select({ _id: 1, subTopic: 1 }).lean();

    // Check if the topic has any subtopics
    if (checkTopic.subTopic.length > 0) {
      let contentFound = false;
      const checkContent = await ContentModel.find({ topic: { $in: checkTopic.subTopic } }).select({ _id: 1 }).lean();
      if (checkContent.length > 0) {
        contentFound = true;
        // Perform further processing for valid content, if needed.
      }
      // If no content is found for any subtopic, throw an error
      if (!contentFound) {
        throw `The topic cannot be published due to invalid subtopic content.`;
      }
    } else {
      // If there are no subtopics, directly check for content associated with the main topic
      const checkContent = await ContentModel.findOne({ topic: ObjectId(data.topicId.toString()) }).select({ _id: 1 }).lean();

      // If no content is found for the main topic, throw an error
      if (!checkContent) {
        throw `The topic cannot be published due to invalid subtopic content.`;
      }
    }

    const dateTime = new Date().getTime()
    // Find and update the topic
    const resultUpdate: any = await TopicModel.findOneAndUpdate({
      // Query: Find by topicId
      _id: data.topicId
    }, {
      // Update: Set new values for active and updatedAt
      active: data.active,
      updatedAt: dateTime
    }, {
      new: true
    })
    // If no result was found, throw an error
    if (!resultUpdate) {
      throw `The topic is not found.`
    }
    // Return a success response
    return {
      data: {
        message: "The topic was updated successfully.",
        _id: resultUpdate._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const listDocument = async (data: IListDocument) => {
  try {
    // Check if not found feature in DB thow error
    const featureData = await FeatureModel.findOne({ name: { '$regex': new RegExp(`^${await prepareQuery(data.featureName)}$`), '$options': 'i' } }).lean()
    if (!featureData) {
      throw `The feature is not found.`
    }

    // Query list of Document data with mainTopic Topic and subTopic
    const result = await DocumentModel.aggregate([
      {
        $match: {
          feature: featureData._id
        }
      },
      {
        $lookup: {
          from: "maintopics",
          let: { documentId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$document", "$$documentId"] }
              }
            },
            {
              $lookup: {
                from: "topics",
                localField: "_id",
                foreignField: "mainTopic",
                pipeline: [
                  {
                    $lookup: {
                      from: "topics",
                      localField: "subTopic",
                      foreignField: "_id",
                      as: "subTopicDetails"
                    }
                  },
                  {
                    $lookup: {
                      from: "contents",
                      localField: "_id",
                      foreignField: "topic",
                      as: "content"
                    }
                  },
                  {
                    "$addFields": {
                      "haveContent": {
                        $cond: {
                          if: {
                            $eq: [{
                              $size: '$content',
                            }, 0],
                          },
                          then: false,
                          else: true,
                        },
                      }
                    }
                  },
                ],
                as: "topicDetails"
              }
            },
            {
              $unwind: {
                path: "$topicDetails",
                preserveNullAndEmptyArrays: true
              }
            },
            {
              $group: {
                _id: "$_id",
                name: { $first: "$name" },
                index: { $first: "$index" },
                active: { $first: "$active" },
                topics: { $push: "$topicDetails" }
              }
            }
          ],
          as: "maintopics"
        }
      },
      {
        $unwind: {
          path: "$maintopics",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        $group: {
          _id: "$_id",
          name: { $first: "$name" },
          index: { $first: "$index" },
          active: { $first: "$active" },
          maintopics: { $push: "$maintopics" }
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          active: 1,
          index: 1,
          mainTopic: {
            $map: {
              input: "$maintopics",
              as: "maintopic",
              in: {
                name: "$$maintopic.name",
                mainTopicId: "$$maintopic._id",
                active: "$$maintopic.active",
                index: "$$maintopic.index",
                topic: {
                  $map: {
                    input: "$$maintopic.topics",
                    as: "topicDetail",
                    in: {
                      title: "$$topicDetail.title",
                      method: "$$topicDetail.method",
                      topic: "$$topicDetail._id",
                      active: "$$topicDetail.active",
                      haveContent: "$$topicDetail.haveContent",
                      index: "$$topicDetail.index",
                      subTopic: {
                        $map: {
                          input: "$$topicDetail.subTopicDetails",
                          as: "subTopicDetail",
                          in: {
                            title: "$$subTopicDetail.title",
                            topicId: "$$subTopicDetail._id",
                            method: "$$subTopicDetail.method",
                            active: "$$subTopicDetail.active",
                            index: "$$subTopicDetail.index",
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
    ]);

    // Sort list of Document data Document mainTopic Topic and subTopic with index
    if (result.length > 0) {
      result.forEach(item => {
        if (item.mainTopic) {
          item.mainTopic.forEach(mainTopic => {
            if (mainTopic.topic) {
              mainTopic.topic.sort((a, b) => a.index - b.index);
              mainTopic.topic.forEach(topic => {
                if (topic.subTopic) {
                  topic.subTopic.sort((a, b) => a.index - b.index);
                }
              });
            }
          });
          item.mainTopic.sort((a, b) => a.index - b.index);
        }
      });
      result.sort((a, b) => a.index - b.index);
    }

    // Return the result data 
    return {
      status: true,
      data: result.length > 0 ? result : []
    }
  } catch (error: any) {
    // Handle errors
    throw error.message ? error.message : error
  }
}

const detailDocumentTopic = async (data: IDetailDocumentTopic) => {
  try {
    // Query topic data and look up contents
    const result = await TopicModel.aggregate([
      {
        $match: {
          _id: ObjectId(data.topicId.toString()) // Match the provided topicId
        }
      },
      {
        $lookup: {
          from: 'contents',
          localField: '_id',
          foreignField: 'topic',
          as: 'contents', // Look up related content documents
        }
      },
      // Unwind the 'contents' array
      { "$unwind": { "path": "$contents", "preserveNullAndEmptyArrays": true } },
      {
        // Project the desired fields
        $project: {
          title: 1,
          method: 1,
          description: 1,
          index: 1,
          contentId: "$contents._id",
          contents: "$contents.content"
        }
      }
    ]);

    // Return the processed data
    return {
      data: result.length > 0 ? result[0] : {},
    }
  } catch (error: any) {
    // Handle errors
    throw error.message ? error.message : error
  }
}

const createSubTopic = async (data: ICreateSubTopic) => {
  try {
    //Is the topic exist?
    const foundTopic = await TopicModel.findOne({ _id: data.topicId })
      .populate({
        path: 'subTopic',
        select: '_id title index'
      })
      .populate({
        path: 'mainTopic',
        select: '_id name document',
        populate: [{
          path: 'document',
          select: '_id name feature',
          populate: [{
            path: 'feature',
            select: '_id name'
          }]
        }
        ]
      }).select({
        mainTopic: 1,
        subTopic: 1,
        title: 1
      })

    if (!foundTopic) {
      throw `The topic is not found.`
    }

    //The topic has content.
    const haveContent = await ContentModel.findOne({ topic: data.topicId }).select({ _id: 1 }).lean()
    if (haveContent) {
      throw `The topic already has content.`
    }
    const foundDuplicate = foundTopic.subTopic.filter(topic => topic.title === data.title)
    if (foundDuplicate.length > 0) {
      throw `The subtopic already exists.`
    }

    //Concatenate ref
    const sanitizedValues = await Promise.all([
      sanitizeString(foundTopic.mainTopic.document.feature.name),
      sanitizeString(foundTopic.mainTopic.document.name),
      sanitizeString(foundTopic.mainTopic.name),
      sanitizeString(foundTopic.title),
      sanitizeString(data.title)
    ]);

    const refData = sanitizedValues.join('_');
    // Add new topic.
    const dateTime = new Date()
    const newSubTopic = new TopicModel({
      title: data.title,
      description: data.description,
      mainTopic: null,
      method: data.method,
      index: data.index,
      ref: refData,
      createdAt: dateTime,
      updatedAt: dateTime
    })
    await newSubTopic.save()

    //Update Index
    let subTopicBulk = TopicModel.collection.initializeUnorderedBulkOp()
    for (let i = data.index; i < foundTopic.subTopic.length; i++) {
      subTopicBulk.find({
        _id: foundTopic.subTopic[i]._id
      })
        .updateOne(
          {
            $set: {
              index: i + 1,
              updatedAt: dateTime,
            }
          }
        );
    }

    if (subTopicBulk.length > 0) {
      await subTopicBulk.execute()
    }

    //Add subTopic to array.
    const getSubTopicId = foundTopic.subTopic.map(topic => topic._id)
    getSubTopicId.splice(data.index, 0, newSubTopic._id);

    await TopicModel.findOneAndUpdate({
      _id: data.topicId
    }, {
      subTopic: getSubTopicId,
      updatedAt: dateTime
    })

    return {
      data: {
        message: "The subtopic was created successfully.",
        _id: newSubTopic._id
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

const updateSubTopic = async (data: IUpdateSubTopic) => {
  try {

    //Is subToic already exist?
    const foundSubTopic = await TopicModel.findOne({ _id: data.subTopicId }).select({ _id: 1, index: 1 }).lean()
    if (!foundSubTopic) {
      throw `The subtopic is not found.`
    }

    //Is the topic exist?
    const foundTopic = await TopicModel.findOne({ subTopic: data.subTopicId })
      .populate({
        path: 'subTopic',
        select: '_id title index'
      })
      .populate({
        path: 'mainTopic',
        select: '_id name document',
        populate: [{
          path: 'document',
          select: '_id name feature',
          populate: [{
            path: 'feature',
            select: '_id name'
          }]
        }
        ]
      }).select({
        mainTopic: 1,
        subTopic: 1,
        title: 1
      })

    if (!foundTopic) {
      throw `The topic is not found.`
    }

    // Check whether the title is duplicated.
    const foundDuplicate = foundTopic.subTopic.filter(topic =>
      topic.title === data.title && topic._id.toString() !== data.subTopicId)
    if (foundDuplicate.length > 0) {
      throw `The subtopic already exists.`
    }

    //Geneate ref.
    const sanitizedValues = await Promise.all([
      sanitizeString(foundTopic.mainTopic.document.feature.name),
      sanitizeString(foundTopic.mainTopic.document.name),
      sanitizeString(foundTopic.mainTopic.name),
      sanitizeString(foundTopic.title),
      sanitizeString(data.title)
    ]);

    const refData = sanitizedValues.join('_');
    // Update subTopic
    const dateTime = new Date()

    await TopicModel.updateOne({ _id: data.subTopicId }, {
      title: data.title,
      description: data.description,
      method: data.method,
      index: data.index,
      ref: refData,
      updatedAt: dateTime
    })

    //Update array and order.
    if (foundSubTopic.index !== data.index) {

      //Move Topic
      const getSubTopicId = foundTopic.subTopic.map(topic => topic._id)
      const fromIndex = getSubTopicId.findIndex(subTopic => subTopic.toString() === data.subTopicId)
      const subTopicList = moveItem(getSubTopicId, data.index, fromIndex)

      let subTopicBulk = TopicModel.collection.initializeUnorderedBulkOp()
      for (let i = 0; i < subTopicList.length; i++) {
        subTopicBulk.find({
          _id: subTopicList[i]
        })
          .updateOne(
            {
              $set: {
                index: i,
                updatedAt: dateTime,
              }
            }
          );
      }

      if (subTopicBulk.length > 0) {
        await subTopicBulk.execute()
      }

      //Update parent Topic
      await TopicModel.findOneAndUpdate({
        _id: foundTopic._id
      }, {
        subTopic: subTopicList,
        updatedAt: dateTime
      })
    }

    return {
      data: {
        message: "The subtopic was updated successfully.",
        _id: data.subTopicId
      }
    }
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export {
  createDocument,
  updateDocument,
  deleteDocument,
  createMainTopic,
  updateMainTopic,
  deleteMainTopic,
  createTopic,
  updateTopic,
  deleteTopic,
  createContent,
  updateContent,
  updateDocumentActive,
  updateMainTopicActive,
  updateTopicActive,
  listDocument,
  detailDocumentTopic,
  createSubTopic,
  updateSubTopic
}