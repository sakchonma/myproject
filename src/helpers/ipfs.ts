import axios from "axios"
import axiosRetry from "axios-retry"
import FormData from "form-data"

export const getImageStream = async (sourceUrl: string) => {
  try {
    const axiosInstance = axios.create();
    axiosRetry(axiosInstance, { retries: 5 });

    const response = await axiosInstance(sourceUrl, {
      method: "GET",
      responseType: "stream",
    });

    return response.data
  } catch {
    throw `Image url can't be reached.`
  }
}

export const pinImageToPinata = async (sourceUrl: string) => {
  try {
    // Create a FormData object to prepare the data for the HTTP request
    let data: any = new FormData();

    // Fetch the image stream from the specified URL
    const imageStream = await getImageStream(sourceUrl);
    data.append(`file`, imageStream, "image");

    // Define Pinata metadata (you can add more metadata if needed)
    const pinataMetadata = JSON.stringify({
      name: 'image',
    });
    data.append('pinataMetadata', pinataMetadata);

    // Define Pinata options for pinning
    const pinataOptions = JSON.stringify({
      cidVersion: 0,
      wrapWithDirectory: true,
    });
    data.append('pinataOptions', pinataOptions);
    
    // Make an HTTP POST request to Pinata API
    const res = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", data, {
      maxBodyLength: Infinity,
      headers: {
        'Content-Type': `multipart/form-data; boundary=${data._boundary}`,
        'Authorization': `Bearer ${process.env.PINATA_TOKEN}` // Include your API token here
      }
    });

    let imageUrl = "";
    if (res.data) {
      // Construct the image URL using the IPFS hash from the response
      imageUrl = `ipfs://${res.data.IpfsHash}/image`;
    }
    return imageUrl;
  } catch (error) {
    // Handle and throw any errors that may occur during the process
    throw error;
  }
}

export const pinMetaToPinata = async (meta) => {

  try {
    let data: any = new FormData();

    data.append(`file`, JSON.stringify(meta), {
      filename: 'meta',
      contentType: 'application/json'
    });

    const pinataMetadata = JSON.stringify({
      name: 'meta',
    });
    data.append('pinataMetadata', pinataMetadata);

    const pinataOptions = JSON.stringify({
      cidVersion: 0,
      wrapWithDirectory: true
    })
    data.append('pinataOptions', pinataOptions);

    const res = await axios.post("https://api.pinata.cloud/pinning/pinFileToIPFS", data, {
      maxBodyLength: Infinity,
      headers: {
        'Content-Type': `multipart/form-data; boundary=${data._boundary}`,
        'Authorization': `Bearer ${process.env.PINATA_TOKEN}`
      }
    });
    let metaUrl = ""
    if (res.data) {
      metaUrl = `${res.data.IpfsHash}/meta`
    }
    return metaUrl
  } catch (error) {
    throw error
  }
}