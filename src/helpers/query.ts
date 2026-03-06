export const prepareQuery = (requestString: String) => {
  try {
    const query = requestString.replace(/\./g, '\\.')
    return query
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}

export const escapeRegExp = async (query: string) => {
  try {
    return query.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&');
  } catch (error: any) {
    throw error.message ? error.message : error
  }
}