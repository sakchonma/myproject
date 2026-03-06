import ProjectFundraisingModel from "../models/projectCryptoFundraising"
import {
  IFundraisingList,
  IInvestorInvestProjectList,
  IFundraisingProjectDetail
} from "../types/projectFundraising"
import {
  getListProjectFundraisingByDateRadis,
  getListProjectFundraisingByRaisedRadis,
  getListInvestorInvestProjectRadis
} from "../utils/projectFundraising"
import { checkPageLimit } from "../helpers/validateFunction"

const listProjectFundraising = async (queryParams: IFundraisingList) => {
  try {
    const { page = 1, limit, sort } = queryParams;
    const skip = page > 1 ? (page - 1) * limit : 0;

    let result: any;
    if (sort == 'date') {
      const nameRadis = 'GetProjectFundraisingSortbyDateListRedis'
      const resultRedis = await getListProjectFundraisingByDateRadis(nameRadis)
      result = resultRedis.data
    } else if (sort == 'raised') {
      const nameRadis = 'GetProjectFundraisingSortbyRaisedListRedis'
      const resultRedis = await getListProjectFundraisingByRaisedRadis(nameRadis)
      result = resultRedis.data
    }

    result = result.map(project => ({
      _id: project._id,
      project: {
        name: project.name ? project.name : null,
        symbol: project.symbol ? project.symbol : null,
        image: project.imageLogo ? project.imageLogo : null,
      },
      round: project.round ? project.round : null,
      date: project.projectDate ? project.projectDate : null,
      raised: project.raised[0] && project.raised[0].amountString ? project.raised[0].amountString : null,
      category: project.categoryProject ? project.categoryProject : null,
      investor: {
        investorLead: project.raised[0] && project.raised[0].investorLead ? project.raised[0].investorLead : [],
        investorTeam: project.raised[0] && project.raised[0].investorTeam ? project.raised[0].investorTeam : []
      },
    }));

    let count = result.length

    if (count < skip) {
      return {
        status: true,
        count: count,
        current: page,
        limit: limit,
        data: [],
      };
    }

    result = await checkPageLimit(result, limit, page)

    return {
      count: count,
      current: page <= 1 ? 1 : page,
      limit: limit,
      data: result.length > 0 ? result : [],
    }
  } catch (error: any) {
    throw error.message || error;
  }
};

const listInvestorInvestProject = async (queryParams: IInvestorInvestProjectList) => {
  try {
    const { page = 1, limit = 10 } = queryParams; // Default values for pagination
    const skip = (page - 1) * limit;

    const redisKey = 'GetInvestorInvestProjectListRedis';
    const redisResult = await getListInvestorInvestProjectRadis(redisKey);
    const projects = redisResult.data;

    const currentDate = new Date();
    const lastMonthDate = new Date(currentDate);
    lastMonthDate.setMonth(currentDate.getMonth() - 1);

    // Format the previous month
    const formattedLastMonth = `${lastMonthDate.toLocaleString('en-US', { month: 'short' })}${lastMonthDate.getFullYear()}`;

    let investorData = [];

    // Filter projects to get investor data for the previous month
    for (const project of projects) {
      for (const raisedEntry of project.raised) {
        if (raisedEntry.raised === formattedLastMonth) { 
          investorData.push({ investorLead: raisedEntry.investorLead, investorTeam: raisedEntry.investorTeam });
        }
      }
    }

    // Initialize an empty object to hold investor details
    const investorDetails: Record<string, { name: string; image: string; investedAmount: number }> = {};

    // Count occurrences of each investor's name and store image
    investorData.forEach((investorEntry) => {
      const combinedInvestors = [...investorEntry.investorLead, ...investorEntry.investorTeam];

      combinedInvestors.forEach((investor) => {
        const investorName = investor.name.toLowerCase(); // Normalize name to lowercase

        if (!investorDetails[investorName]) {
          investorDetails[investorName] = {
            name: investor.name, // Store original name
            image: investor.image, // Store image once
            investedAmount: 0, // Initialize count
          };
        }

        // Increment the invested amount (occurrence count)
        investorDetails[investorName].investedAmount += 1;
      });
    });

    // Create response structure
    const totalInvestors = Object.keys(investorDetails).length; // Total unique investors

    // Prepare paginated data
    const paginatedData = Object.values(investorDetails)
      .map((investor) => ({
        name: investor.name.charAt(0).toUpperCase() + investor.name.slice(1), // Capitalize first letter
        image: investor.image,
        investedAmount: investor.investedAmount,
      }))
      .slice(skip, skip + limit); // Apply pagination

    return {
      status: true,
      count: totalInvestors,
      current: page,
      limit: limit,
      data: paginatedData, // Return paginated data
    };

  } catch (error) {
    throw new Error(error.message || error);
  }
};

const fundraisingProjectDetail = async (data: IFundraisingProjectDetail) => {
  try {
    const projectDetails = await ProjectFundraisingModel.findOne({ _id: data.project });

    if (!projectDetails) {
      return { status: false, message: "The project is not found! Please try again." };
    }

    let totalRaisedAmount = 0;

    for (const entry of projectDetails.raised) {
      totalRaisedAmount += entry.amount;

      if (entry.raised) {
        const date = new Date(entry.raised);
        entry.raised = date.toLocaleString("en-US", { month: "short", year: "numeric" });
      }
    }

    const millions = totalRaisedAmount / 1_000_000;
    const formattedTotalRaised = (millions % 1 === 0)
      ? `$${Math.floor(millions)}M`
      : `$${millions.toFixed(2)}M`;

    return {
      status: true,
      data: {
        _id: projectDetails._id,
        project: {
          name: projectDetails.name || null,
          symbol: projectDetails.symbol || null,
          image: projectDetails.imageLogo || null,
          description: projectDetails.descriptionProject || null,
        },
        website: projectDetails.websiteProject || "",
        community: projectDetails.community || [],
        category: projectDetails.categoryProject || [],
        totalRaised: formattedTotalRaised,
        raised: projectDetails.raised || [],
      },
    };
  } catch (error) {
    throw error?.message || error;
  }
};


export {
  listProjectFundraising,
  listInvestorInvestProject,
  fundraisingProjectDetail
}