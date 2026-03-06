const checkDuplicateItem = async (items) => {
  for (let i = 0; i < items.length - 1; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (items[i].name === items[j].name) {
        return true
      }
    }
  }
  return false
}

export {
  checkDuplicateItem
}