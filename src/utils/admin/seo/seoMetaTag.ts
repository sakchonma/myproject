export const getTags = (findTags: any) => {
  let tag = findTags.length > 0 ? findTags[0].name : ''
  for (let i = 1; i < findTags.length; i++) {
    if (tag) {
      tag = tag + ', ' + findTags[i].name
    }
  }
  return tag
}

export const getTagsProject = (findTags: any) => {
  let tag = findTags.length > 0 ? findTags[0] : ''
  for (let i = 1; i < findTags.length; i++) {
    if (tag) {
      tag = tag + ', ' + findTags[i]
    }
  }
  return tag
}