import { redisClient, promisify } from "../helpers/redisClient"
import ProjectFundraisingModel from "../models/projectCryptoFundraising"
import { FundraisingProject } from "../types/projectFundraising"

export const getListProjectFundraisingByDateRadis = async (
  nameRadis: string
) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisResult = await getAsync(nameRadis)
    if (redisResult === null) {
      const response = await getListFundraisingByDate()
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(nameRadis, 86400, JSON.stringify(response))

        return response;
      } else {
        throw `getListProjectFundraising error`
      }
    }
    return JSON.parse(redisResult)
  } catch (error) {
    throw error
  }
}

export const getListFundraisingByDate = async () => {
  const data = await ProjectFundraisingModel.find(
    {
      name: { $ne: null, $not: /^\s*$/ },
      round: { $ne: null, $not: /^\s*$/ },
      projectDate: { $ne: null, $not: /^\s*$/ },
      raised: { $ne: [] }
    });
  data.sort((a, b) => {
    const dateA: any = a.raised[0] ? new Date(a.raised[0].raised) : null;
    const dateB: any = b.raised[0] ? new Date(b.raised[0].raised) : null;

    if (dateA === null && dateB === null) return 0; // Both are null
    if (dateA === null) return 1; // Move nulls to the end
    if (dateB === null) return -1; // Move nulls to the end

    return dateB - dateA; // Sort in descending order
  });

  return { data: data };
}

export const getListProjectFundraisingByRaisedRadis = async (
  nameRadis: string
) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisResult = await getAsync(nameRadis)
    if (redisResult === null) {
      const response = await getListFundraisingByRaised()
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(nameRadis, 86400, JSON.stringify(response))

        return response;
      } else {
        throw `getListProjectFundraising error`
      }
    }
    return JSON.parse(redisResult)
  } catch (error) {
    throw error
  }
}

export const getListFundraisingByRaised = async () => {
  try {
    const fundraisingProjects: FundraisingProject[] = await ProjectFundraisingModel.find(
      {
        name: { $ne: null, $not: /^\s*$/ },
        round: { $ne: null, $not: /^\s*$/ },
        projectDate: { $ne: null, $not: /^\s*$/ },
        raised: { $ne: [] }
      }
    );

    // Group projects by name
    const groupedProjectsArray = Object.entries(
      fundraisingProjects.reduce((accumulator: Record<string, FundraisingProject[]>, project) => {
        const { name: projectName } = project;

        if (!accumulator[projectName]) {
          accumulator[projectName] = [];
        }
        accumulator[projectName].push(project);
        return accumulator;
      }, {})
    ).map(([name, projects]) => ({ name, projects }));

    const currentDate = new Date();

    // Calculate and format the previous month
    const previousMonth = new Date(currentDate);
    previousMonth.setMonth(currentDate.getMonth() - 1);
    const formattedPreviousMonth = `${previousMonth.toLocaleString('en-US', { month: 'short' })}${previousMonth.getFullYear()}`;

    // Collect projects with matching raised month
    let result: FundraisingProject[] = [];
    for (const group of groupedProjectsArray) {
      const matchingProject = group.projects.find(
        (p) => p.raised?.[0]?.raised === formattedPreviousMonth
      );

      if (matchingProject) {
        result.push(matchingProject);
      }
    }

    // Sort the result by the amount raised
    result.sort((a, b) => {
      const amountA = a.raised?.[0]?.amount || 0;
      const amountB = b.raised?.[0]?.amount || 0;
      return amountB - amountA;
    });

    return { data: result };
  } catch (error) {
    console.error('Error fetching fundraising projects:', error);
    return { status: 'error', message: 'Failed to fetch fundraising projects' };
  }
};

export const getListInvestorInvestProjectRadis = async (
  nameRadis: string
) => {
  try {
    const getAsync = promisify(redisClient.get).bind(redisClient),
      redisResult = await getAsync(nameRadis)
    if (redisResult === null) {
      const response = await getListInvestorInvestProject()
      if (response) {
        const setAsync = promisify(redisClient.setex).bind(redisClient)
        await setAsync(nameRadis, 86400, JSON.stringify(response))

        return response;
      } else {
        throw `getListInvestorInvestProject error`
      }
    }
    return JSON.parse(redisResult)
  } catch (error) {
    throw error
  }
}

export const getListInvestorInvestProject = async () => {
  try {
    const fundraisingProjects = await ProjectFundraisingModel.find(
      {
        name: { $ne: null, $not: /^\s*$/ },
        round: { $ne: null, $not: /^\s*$/ },
        projectDate: { $ne: null, $not: /^\s*$/ },
        raised: { $ne: [] }
      });
    const groupedProjectsByName = fundraisingProjects.reduce((accumulatedProjects: any, project: any) => {
      const projectName = project.name;
      if (!accumulatedProjects[projectName]) {
        accumulatedProjects[projectName] = [];
      }
      accumulatedProjects[projectName].push(project);
      return accumulatedProjects;
    }, {});

    const currentDate = new Date();

    // Create a new date object for the previous month
    const previousMonth = new Date(currentDate);
    previousMonth.setMonth(currentDate.getMonth() - 1);

    // Format the previous month
    const formattedPreviousMonth = `${previousMonth.toLocaleString('en-US', { month: 'short' })}${previousMonth.getFullYear()}`;

    const filteredAndSortedProjects = Object.values(groupedProjectsByName)
      .map((projectsByName: any) => {
        const filteredRaisedEntries = projectsByName.flatMap((project: any) => {
          // Ensure `raised` exists and is an array
          if (!project.raised || !Array.isArray(project.raised)) return [];

          return project.raised.filter((raisedEntry: any) => {
            return (
              (raisedEntry.raised == formattedPreviousMonth)
            );
          });
        });

        if (filteredRaisedEntries.length > 0) {
          return { ...projectsByName[0]._doc, raised: filteredRaisedEntries };
        }
        return null;
      })
      .filter(Boolean)
      .sort((projectA: any, projectB: any) => {
        const amountA = projectA.raised?.[formattedPreviousMonth]?.amount || 0;
        const amountB = projectB.raised?.[formattedPreviousMonth]?.amount || 0;

        return amountB - amountA;
      });


    return { data: filteredAndSortedProjects };
  } catch (error) {
    console.error('Error fetching fundraising projects:', error);
    return { status: 'error', message: 'Failed to fetch fundraising projects' };
  }
};
