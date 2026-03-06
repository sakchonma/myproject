import { Model, Document } from 'mongoose';

interface PaginationOptions {
  page: number;
  limit: number;
  sort?: string;
  projection?: any
}

interface CustomPaginationResult<T> {
  data: any,
  limit: number;
  current: number;
  count: number;
}

export async function paginateAggregateCustom<T extends Document>(
  model: Model<T>,
  pipeline: any[],
  options: PaginationOptions
): Promise<CustomPaginationResult<T>> {
  const { page, limit } = options;
  const skip = (page - 1) * limit;

  // Add a $facet stage to the pipeline to perform both data retrieval and count in one go
  const facetPipeline = [
    ...pipeline,
    {
      $facet: {
        docs: [{ $skip: skip }, { $limit: limit }], // Pagination applied here
        totalCount: [{ $count: 'totalDocs' }]
      }
    }
  ];

  // Execute the modified pipeline
  const results = await model.aggregate(facetPipeline);

  // Since $facet returns an array of results for each facet, extract the data
  const data = results[0].docs;
  const count = results[0].totalCount[0] ? results[0].totalCount[0].totalDocs : 0;

  // Calculate totalPages, nextPage, prevPage, etc.
  // const totalPages = Math.ceil(count / limit);
  // const hasNextPage = page < totalPages;
  // const hasPrevPage = page > 1;
  // const nextPage = hasNextPage ? page + 1 : null;
  // const prevPage = hasPrevPage ? page - 1 : null;

  return {
    data: data,
    limit,
    current: page,
    count,
  };
}

export async function paginateFind<T extends Document>(
  model: Model<T>,
  conditions: any,
  options: PaginationOptions & { projection?: any }
): Promise<CustomPaginationResult<T>> {
  const { page, limit, sort, projection } = options;
  const skip = (page - 1) * limit;

  const count = await model.countDocuments(conditions);
  let query = model.find(conditions, projection).skip(skip).limit(limit); // Query without sorting

  // Apply sorting if sort is provided
  if (sort) {
    const sortData: { [key: string]: number } = {}; // Define sortData object
    sortData[sort] = -1; // Assuming default sort order is descending
    query = query.sort(sortData);
  }

  const data = await query;

  // const totalPages = Math.ceil(count / limit);
  // const hasNextPage = page < totalPages;
  // const hasPrevPage = page > 1;
  // const nextPage = hasNextPage ? page + 1 : null;
  // const prevPage = hasPrevPage ? page - 1 : null;

  return {
    data: data,
    limit,
    current: page,
    count,
  };
}

