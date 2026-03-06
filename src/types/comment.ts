import { Schema, Types, ObjectId } from "mongoose"
export interface IProjectCommentCreate {
  projectId: string,
  votingcontestsId: string,
  address: string,
  comment: string,
}
export interface IProjectCommentLike {
  commentId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  projectId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  votingcontestsId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  address?: string,
}
export interface IProjectCommentDisLike {
  commentId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  projectId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  votingcontestsId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  address?: string,
}
export interface IProjectCommentReport {
  commentId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  projectId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  votingcontestsId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  address?: string,
}
export interface IProjectCommentList {
  page?: number,
  projectId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  votingcontestsId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  limit?: number,
  sort?: string,
  userId?: string,
  nameToken?: string,
  name?: string,
}
export interface IProjectCommentBan {
  commentId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  projectId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  ban?: Boolean
}
export interface IProjectCommentUtilsFunc {
  commentId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  projectId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  address?: string,
}
export interface IFindProfileById {
  profile?: string,
}
export interface IFuncCheckCommentByIdProfile {
  profileId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  projectId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  votingcontestsId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
}
export interface IFuncCheckCommentFieldLike {
  like: Boolean,
}
export interface ICheckIdVoteAndProjectId {
  projectId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  votingcontestsId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string
}
export interface IPaginateCommentList {
  project?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  votingContest?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  active?: boolean,
  nameToken?: any
}
export interface IFuncCheckUserLike {
  commentId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  profileId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string
}
export interface IFuncCheckUserDislike {
  commentId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  profileId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string
}
export interface IFuncCheckUserReport {
  commentId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  profileId?: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string
}
export interface ICountLike {
  userLikeReport: boolean,
}
export interface ICountDislike {
  userLikeReport: boolean,
}
export interface ICommentDataLikeAndReport {
  _id: ObjectId |
  Types.ObjectId |
  Schema.Types.ObjectId |
  string,
  checkType: string
}