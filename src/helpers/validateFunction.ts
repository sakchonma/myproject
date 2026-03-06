
export const checkSpecialCharacter = async (requestString: String) => {
  try {
    const regex = /[\!\@\#\$\%\^\&\*\)\(\+\=\.\<\>\{\}\[\]\:\;\'\"\|\~\`\<\>]/g;
    const found = requestString.match(regex);
    if (found) {
      if (found.length) {
        throw `have special character`
      }
    }

    return requestString.toString()
  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

export const checkSpecialCharacterProject = async (requestString: String) => {
  try {
    const regex = /[\!\@\#\$\%\^\&\*\+\=\<\>\{\}\:\;\'\"\|\~\`\<\>]/g;
    const found = requestString.match(regex);
    if (found) {
      if (found.length) {
        throw `have special character`
      }
    }

    return requestString.toString()
  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

export const checkSpecialCharacterToken = async (requestString: String) => {
  try {
    const regex = /[\!\@\#\%\^\&\*\)\(\=\<\>\{\}\[\]\:\;\'\"\|\~\`\<\>]/g;
    const found = requestString.match(regex);
    if (found) {
      if (found.length) {
        throw `have special character`
      }
    }

    return requestString.toString()
  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

export const checkSpecialCharacterForComment = async (requestString: String) => {
  try {
    const regex = /[\!\@\#\$\%\^\&\*\)\(\+\=\<\>\{\}\[\]\:\;\'\"\|\~\`\<\>]/g;
    const found = requestString.match(regex);
    if (found) {
      if (found.length) {
        throw `have special character`
      }
    }

    return requestString.toString()
  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

export const checkSpecialCharacterMail = async (requestString: String) => {
  try {
    const regex = /[\!\#\$\%\^\&\*\)\(\+\=\<\>\{\}\[\]\:\;\'\"\|\~\`\<\>]/g;
    const found = requestString.match(regex);
    if (found) {
      if (found.length) {
        throw `have special character`
      }
    }

    return requestString.toString()
  } catch (error: any) {
    throw error.message ? error.message : error
  }

}

export const checkUrlImage = async (url: string) => {
  const imageUrlPattern = /^https?:\/\/.+\.(jpg|jpeg|png|webp|avif|gif|svg)$/;
  if (!imageUrlPattern.test(url)) {
    throw `Url Image is invalid`;
  }
}

export const checkSizeImage = async (size: string) => {
  const sizeImagePattern = /^\d+x\d+$/;
  if (!sizeImagePattern.test(size)) {
    throw `Size Image is invalid`;
  }
}

export const checkLinkUrl = async (link: string) => {
  const linkUrlPattern = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/;
  if (!linkUrlPattern.test(link)) {
    throw `Link Url is invalid`;
  }
}

export const checkStartAt = async (startAt: any) => {
  const currentTime = new Date();

  const startAtDate = new Date(startAt);
  const currentTimeWithoutSeconds = new Date(currentTime.getFullYear(), currentTime.getMonth(), currentTime.getDate(), currentTime.getHours(), currentTime.getMinutes(), 0, 0);
  const startAtWithoutSeconds = new Date(startAtDate.getFullYear(), startAtDate.getMonth(), startAtDate.getDate(), startAtDate.getHours(), startAtDate.getMinutes(), 0, 0);

  if (startAtWithoutSeconds.getTime() < currentTimeWithoutSeconds.getTime()) {
    throw `The time is not greater than or equal to the current time.`;
  }
};

export const checkContacts = async (contacts: any[]) => {
  for (const contact of contacts) {
    const url = contact.url?.toString();
    const socialType = contact.socialType?.toString();
    if ((!url || url.trim() === "") || (!socialType || socialType.trim() === "")) {
      throw `url or socialType cannot be null or empty.`
    }
    await checkLinkUrl(url);
  }
}

export const sanitizeString = async (input: string) => {
  return input.replace(/[ \/?!_]+/g, '-');
}

export const checkPageLimit = (results: any, limit: number, page: number) => {
  if (limit == 0 && page == 0) {
    return results;
  }
  if (page == 0) {
    page = 1
  }
  const numberPerPage = limit;
  const currentPage = page;

  const trimStart = (currentPage - 1) * numberPerPage;
  const trimEnd = trimStart + numberPerPage;
  results = results.slice(trimStart, trimEnd);

  return results;
};