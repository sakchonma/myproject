import DocumentModel from "../../models/document"
import FeatureModel from "../../models/feature"
import TopicModel from "../../models/topic"
import {
  IListDocument,
  IDetailDocumentTopicForUser,
} from "../../types/document"
import { prepareQuery } from "../../helpers/query"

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
          feature: featureData._id,
          active: true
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
                "active": true
              }
            },
            {
              $lookup: {
                from: "topics",
                localField: "_id",
                foreignField: "mainTopic",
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
              $lookup: {
                from: "topics",
                localField: "topicDetails.subTopic",
                foreignField: "_id",
                as: "topicDetails.subTopicDetails"
              }
            },
            {
              $group: {
                _id: "$_id",
                name: { $first: "$name" },
                index: { $first: "$index" },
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
          maintopics: { $push: "$maintopics" }
        }
      },
      {
        $project: {
          _id: 1,
          name: 1,
          index: 1,
          mainTopic: {
            $map: {
              input: "$maintopics",
              as: "maintopic",
              in: {
                name: "$$maintopic.name",
                mainTopicId: "$$maintopic._id",
                index: "$$maintopic.index",
                topic: {
                  $map: {
                    input: {
                      $filter: {
                        input: "$$maintopic.topics",
                        as: "topicDetail",
                        cond: { $eq: ["$$topicDetail.active", true] }
                      }
                    },
                    as: "topicDetail",
                    in: {
                      title: "$$topicDetail.title",
                      method: "$$topicDetail.method",
                      topic: "$$topicDetail._id",
                      ref: "$$topicDetail.ref",
                      index: "$$topicDetail.index",
                      subTopic: {
                        $map: {
                          input: {
                            $filter: {
                              input: "$$topicDetail.subTopicDetails",
                              as: "subTopicDetail",
                              cond: { $eq: ["$$subTopicDetail.active", true] }
                            }
                          },
                          as: "subTopicDetail",
                          in: {
                            title: "$$subTopicDetail.title",
                            topicId: "$$subTopicDetail._id",
                            method: "$$subTopicDetail.method",
                            ref: "$$subTopicDetail.ref",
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

const detailDocumentTopic = async (data: IDetailDocumentTopicForUser) => {
  try {
    // Use aggregation query on the TopicModel collection.
    const result = await TopicModel.aggregate([
      {
        // Match documents matches the 'data.ref' value and 'active' is true.
        $match: {
          ref: data.ref,
          active: true
        }
      },
      {
        // Perform a left outer join with the 'contents' collection.
        $lookup: {
          from: 'contents',
          localField: '_id',
          foreignField: 'topic',
          as: 'contents',
        }
      },
      {
        // Unwind the 'contents' array, flattening it into separate documents.
        "$unwind": { "path": "$contents", "preserveNullAndEmptyArrays": true }
      },
      {
        // Project fields from the documents in the aggregation pipeline.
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

    // Return an object with a 'data' property.
    return {
      data: result.length > 0 ? result[0] : {},
    }
  } catch (error: any) {
    // Handle errors 
    throw error.message ? error.message : error;
  }
}

export {
  listDocument,
  detailDocumentTopic,
}