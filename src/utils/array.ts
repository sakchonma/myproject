export const moveItem = (array, to, from) => {
  const item = array[from];
  array.splice(from, 1);
  array.splice(to, 0, item);
  return array;
};

export const pagination = async (results: any, limit: number, page: number) => {
  let result = {
    count: results.length,
    current: page || 1,
    limit,
    data: []
  }

  const trimStart = (result.current - 1) * limit;
  const trimEnd = trimStart + limit;
  result.data = results.slice(trimStart, trimEnd);

  return result;
}