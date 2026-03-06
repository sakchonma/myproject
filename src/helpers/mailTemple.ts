import {
  sendEmail,
  emailTemplate
} from "../helpers/sendEmail"

const sendMailCodeToUser = async (
  email: string,
  code: string
) => {
  const mail: string = ' <p style="color: white;">Dear UpOnly user,</p> <br>' +
    ' <p style="color: white;">Thank you for verifying your email address.</p> ' +
    '<p style="color: white;"> Your verification code is <span style="font-weight: bold;"><h1>' +
    code +
    "</h1></span></p>" +
    '<p style="color: white;">Please enter the code within 5 minute or the verification code will expire automatically.</p>'

  const mailOptions = {
    to: email, // list of receivers
    subject: "Confirm your Email account", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}

const sendMailCodeToJudges = async (
  email: string,
  code: string
) => {
  const mail: string = ' <p style="color: white;">Dear UpOnly Judges,</p> <br>' +
    ' <p style="color: white;">Thank you for verifying your email address.</p> ' +
    '<p style="color: white;">  Your verification code is  <span style="font-weight: bold;"><h1>' +
    code +
    "</h1></span></p>" +
    '<p style="color: white;">Please take a photo with the verification code and upload it to the system.</p>';

  const mailOptions = {
    to: email, // list of receivers
    subject: "Confirm verify Judges Email account", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}

const sendMailApprove = async (
  event: string,
  email: string,
  text: string
) => {
  const mail: string = ' <p style="color: white;">Dear UpOnly user,</p> <br>' +
    ' <p style="color: white;">Thank you for verifying ' + event + '.</p> ' +
    '<p style="color: white;"> Your ' + event + ' is Approve<br>' +
    // '<span style="font-weight: bold;"note: ' + text + "</span></p>" +
    '<p style="color: white;">Thank you for the information, we will take your information up on our website.</p>'

  const mailOptions = {
    to: email, // list of receivers
    subject: "UPO Approve " + event + "", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}

const sendMailReject = async (
  event: string,
  email: string,
  text: string,
) => {
  const mail: string = ' <p style="color: white;">Dear UpOnly user,</p> <br>' +
    ' <p style="color: white;">Thank you for verifying ' + event + '.</p> ' +
    '<p style="color: white;"> Your ' + event + ' is Reject</p><br>' +
    '<p style="color: white;"> Note: ' + text + '</p><br>' +
    '<p style="color: white;">Please verify the content is correct and submit the information for confirmation again.</p>'

  const mailOptions = {
    to: email, // list of receivers
    subject: "UPO Reject " + event + "", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}

const sendMailCodeToVerifyProject = async (
  email: string,
  code: string
) => {
  const mail: string = ' <p style="color: white;">Dear UpOnly Project Owner,</p> <br>' +
    ' <p style="color: white;">Thank you for verifying your email address.</p> ' +
    '<p style="color: white;">  Your verification code is  <span style="font-weight: bold;"><h1>' +
    code +
    "</h1></span></p>" +
    '<p style="color: white;">Please take a photo with the verification code ,ID card or passport and upload it to the system.</p>';

  const mailOptions = {
    to: email, // list of receivers
    subject: "Confirm verify OwnerProject Email account", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}

const sendMailClaimToOwner = async (
  email: string,
  hash: string,
  nameProject: string,
  projectId: string
) => {
  const mail: string = ' <p style="color: white;">Dear ' + nameProject + ',</p> <br>' +
    ' <p style="color: white;">As ' + nameProject + ' has been listed on UpOnly platform. we would like to invite you to our self reporting system where you can update information about your project real-time on our UpOnly platform. Here are a few steps.</p> ' +
    ' <p style="color: white;">1. Enter this link</p> ' +
    '<link style="font-weight: bold;">' +
    process.env.UPO_URL + 'claim/' + nameProject + '/' + hash + '?' + `id=${projectId}`
  "</link></p>" +
    ' <p style="color: white;">2. Connect wallet, create an account on app.uponly.com</p> ' +
    ' <p style="color: white;">3. Click \'Self reported dashboard\' to accept access.</p> '

  const mailOptions = {
    to: email, // list of receivers
    subject: "Self reported dashboard access in UpOnly platform.", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}


const sendMailClaimToOwnerApprove = async (
  email: string,
  nameProject: string
) => {
  const mail: string = ' <p style="color: white;">Dear ' + nameProject + ',</p> <br>' +
    ' <p style="color: white;">Congratulations! You are now able to access self reported dashboard and update information about your project anytime now.</p> <br> '

  const mailOptions = {
    to: email, // list of receivers
    subject: "Self reported dashboard on UpOnly has been approved.", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}

const sendMailToInvestor = async (
  email: string,
  key: string,
  projectName: string,
) => {
  const mail: string = ' <p style="color: white;">Dear ' + 'KOL' + ',</p> <br>' +
    ' <p style="color: white;">As ' + 'KOL' + ' has been listed on the UpOnly platform. We would like to invite you to our self-reporting system where you can update information about ' + projectName + ' project in real time on our UpOnly platform. Here are a few steps.</p> ' +
    ' <p style="color: white;">1. Enter this link</p> ' +
    '<link style="font-weight: bold;">' +
    process.env.UPO_URL + 'track-mate/' + key +
    "</link></p>" +
    ' <p style="color: white;">2. Connect wallet, create an account on app.uponly.com</p> ' +
    ' <p style="color: white;">3. Input \'Self reported dashboard\' to from.</p> '

  const mailOptions = {
    to: email, // list of receivers
    subject: "The email is for investors to fill in their information for the project owner to consider. co-investment in " + projectName + " project.", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}

const sendMailVerifyClaimProject = async (
  userName: string,
  projectName: string,
  email: string,
  code: string
) => {
  const mail: string = ' <p style="color: white;">Dear ' + userName + ',</p> <br>' +
    ' <p style="color: white;">This verification code is used for claiming Project ' + projectName + " identifying and verifying the user's identity.</p> " +
    ' <p style="color: white;"> <span style="font-weight: bold;"><h1>' +
    code +
    "</h1></span></p>" +
    ' <p style="color: white;">Please upload KYC Photo.</p>' +
    ' <p style="color: white;">1. Write down the code received from UpOnly on a piece of paper</p> ' +
    ' <p style="color: white;">2. Take a clear photo of you holding a piece of paper with the code you received in this email.</p> ' +
    ' <p style="color: white;">3. The date on the paper containing Code/Date/Signature must be the date you the KYC (according to UTC time).</p> ' +
    ' <p style="color: white;">4. Please double-check your information before submitting the form. Recommended file type: PNG Only 10MB max file size.</p><br>' +
    ' <p style="color: white;">Please do not disclose it to anyone.</p> <br>'

  const mailOptions = {
    to: email, // list of receivers
    subject: "Verify your project.", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}

const sendMailCodeOpenApi = async (
  email: string,
  code: string
) => {
  const mail: string = ' <p style="color: white;">Dear UpOnly user,</p> <br>' +
    ' <p style="color: white;">We appreciate your registration for our open API. Thank you for your engagement. </p> ' +
    '<p style="color: white;"> Your verification code is <span style="font-weight: bold;"><h1>' +
    code +
    "</h1></span></p>" +
    '<p style="color: white;">We kindly request that you enter the provided code within a time frame of 5 minutes. Please be advised that failing to adhere to this time constraint will result in the automatic expiry of your verification code.</p>'

  const mailOptions = {
    to: email, // receiver
    subject: "Confirm your Email account", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}

const sendMailVerifyCodeRegenerateOpenApi = async (
  email: string,
  code: string
) => {
  // Create the email content with HTML formatting
  const mail: string = ' <p style="color: white;">Dear UpOnly user,</p> <br>' +
    ' <p style="color: white;">We’ve received a request to regenerate the key. To get a new key please Enter the verification code in your browser. </p> ' +
    '<p style="color: white;"> Your verification code is <span style="font-weight: bold;"><h1>' +
    code +
    "</h1></span></p>" +
    '<p style="color: white;">We kindly request that you enter the provided code within a time frame of five minutes. Please be advised that failing to adhere to this time constraint will result in the automatic expiry of your verification code.</p>';

  // Define email options
  const mailOptions = {
    to: email, // Receiver's email address
    subject: "Confirm your Email account", // Subject line of the email
    html: emailTemplate(mail), // HTML content of the email (possibly generated by a function)
  };

  try {
    // Send the email using the sendEmail function
    return sendEmail(mailOptions);
  } catch (err) {
    // Handle any errors
    throw err;
  }
}

const sendMailApproveBlogTemp = async (
  event: string,
  email: string,
  text: string
) => {
  const mail: string = ' <p style="color: white;">Dear UpOnly user,</p> <br>' +
    ' <p style="color: white;">Thank you for verifying your blog. We are pleased to inform you that your blog has been approved.</p> ' +
    '<p style="color: white;">We appreciate the information you have provided and will promptly update our website accordingly.<br>' +
    '<p style="color: white;">If you have any further questions or need assistance, please do not hesitate to contact our UpOnly team.</p>'

  const mailOptions = {
    to: email, // list of receivers
    subject: "UPO Approve " + event + "", // Subject line
    html: emailTemplate(mail),
  }
  try {
    return sendEmail(mailOptions)
  } catch (err) {
    throw err
  }
}

export {
  sendMailCodeToUser,
  sendMailCodeToJudges,
  sendMailApprove,
  sendMailReject,
  sendMailCodeToVerifyProject,
  sendMailClaimToOwner,
  sendMailClaimToOwnerApprove,
  sendMailToInvestor,
  sendMailVerifyClaimProject,
  sendMailCodeOpenApi,
  sendMailVerifyCodeRegenerateOpenApi,
  sendMailApproveBlogTemp
}