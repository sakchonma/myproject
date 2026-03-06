import sgMail from "@sendgrid/mail"
import {
  NodeMailgun
} from "ts-mailgun"
import {
  MAIL_CONFIG,
} from "../consts/email"
import {
  IMail
} from "../types/email"
import {
  loggerErrorEmail
} from '../middlewares/log'

const sendEmail = async (mailOptions: IMail) => {
  try {
    if (process.env.MAIL_USE == "MAILGUN") {
      const mailer = new NodeMailgun()

      mailer.apiKey =
        process.env.MAILGUN_API_KEY
      mailer.domain =
        process.env.MAILGUN_DOMAIN

      mailer.options = {
        host: 'api.eu.mailgun.net'
      }
      mailer.fromEmail = MAIL_CONFIG.MAILFORM || mailOptions.from.email;
      mailer.fromTitle = MAIL_CONFIG.MAILFORMNAME || mailOptions.from.name;

      mailer.init()

      await mailer
        .send(mailOptions.to, mailOptions.subject, mailOptions.html)
        .then((result) => {
          console.log("MAILGUN send: successfully,", result)
          return true
        })
        .catch((error) => {
          console.log("MAILGUN send: Error,", error)
          return false
        })

    } else if (process.env.MAIL_USE == "SENDGRID") {
      const mail: any = sgMail.setApiKey(process.env.SENDGRID_API_KEY || "")
      mailOptions.from = {
        email: MAIL_CONFIG.MAILFORM || mailOptions.from.email,
        name: MAIL_CONFIG.MAILFORMNAME || mailOptions.from.name,
      }
      await mail
        .send(mailOptions)
        .then((result) => {
          return result
        })
        .catch((error) => {
          loggerErrorEmail(200, "SENDGRID send: Error " + error)
          console.log("SENDGRID send: Error,", error)
          return false
        })
    }
  } catch (error) {
    throw error
  }
}

const emailTemplate = (content: string): string => {
  const html: string =
    "<div>" +
    '    <table border="0" cellpadding="0" cellspacing="0" align="center" style="font-family: Roboto,RobotoDraft,Helvetica,Arial,sans-serif; max-width:700px; min-width:250px; font-family:Arial, verdana, sans-serif; background-color: #0F1525;">' +
    "        <!-- Header Fold | Begin -->" +
    "        <tr>" +
    "            <td>" +
    '                <table border="0" cellpadding="0" cellspacing="0" style="width:100%; color: #091e42; font-size: 12px;">' +
    "" +
    "                    <tr>" +
    '                        <td style=""><img src="#" alt="" style="max-width: 100%;"></td>' +
    "                    </tr>" +
    "                    <tr>" +
    '                        <td style="height:5px;"> </td>' +
    "                    </tr>" +
    "                </table>" +
    "            </td>" +
    "        </tr>" +
    "        <tr>" +
    '            <td style="text-align: center;">' +
    '                <a href="https://dev.upon.ly/">' +
    '                    <img src="https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/icon/uponly-logo.png" alt="UpOnly" class="logo-icon" style="width: 250px;">' +
    "                </a>" +
    "" +
    "            </td>" +
    "        </tr>" +
    "        <tr>" +
    '            <td style="height:5px;"> </td>' +
    "        </tr>" +
    "        <tr>" +
    '            <td style="text-align: center;">' +
    '                <table border="0" cellpadding="0" cellspacing="0" align="center" style="    border-top: 1px solid #98a0b559;width:100%; margin: 0 auto; color: #FFFFFF !important; font-size: 18px; line-height: 28px; background-color: #282C39; text-align: center;">' +
    "                    <tr>" +
    '                        <td style="height:50px;"> </td>' +
    "                    </tr>" +
    "                    <tr>" +
    "                        <td>" +
    '                            <table border="0" cellpadding="0" cellspacing="0" align="center" style="width:80%; margin: 0 auto; color: #FFFFFF !important; font-size: 16px; line-height: 26px; background-color: #282C39; text-align: left;">' +
    "                                <!-- Offer Fold | Begin -->" +
    "                                <tr>" +
    "                                    <td>" +
    content +
    "                                    </td>" +
    "                                </tr>" +
    "                            </table>" +
    "                        </td>" +
    "                    </tr>" +
    "                    <tr>" +
    "                        <td> " +
    '                           <table border="0" cellpadding="0" cellspacing="0" align="center" style="width:80%; margin: 0 auto; color: #FFFFFF !important; font-size: 16px; line-height: 26px; background-color: #282C39; text-align: left;">' +
    "                                <tr>" +
    "                                    <td>" +
    "<p>Yours sincerely,</p>  <p>UpOnly Team</p>" +
    "                                    </td>" +
    "                                </tr>" +
    "                            </table>" +
    "                       </td>" +
    "                    </tr>" +
    "                </table>" +
    "            </td>" +
    "        </tr>" +
    "        <tr>" +
    "            <td>" +
    '                <table border="0" cellpadding="0" cellspacing="0" style="padding-top: 20px;padding-bottom: 50px;width: 100%;text-align: center;color: #FFFFFF; font-size: 14px; line-height: 18px; background: #282C39;">' +
    "                    <tr>" +
    '                        <td style="height:50px;border-top: 1px solid #98a0b559;"> </td>' +
    "                    </tr>" +
    "                    <tr>" +
    "                        <td>" +
    '                            <table border="0" cellpadding="0" cellspacing="0" style="width:80%; text-align:left; color: #fff; margin-left:auto; margin-right: auto; border-radius:5px;' +
    '								font-size: 14px;">' +
    "                                <tr>" +
    '                                    <td style="width: 100%; min-height: 50px;">' +
    "                                       <p style=\"text-align: center;\">Follow us here</p>" +
    "                                    </td>" +
    "                                </tr>" +
    "                            </table>" +
    "                        </td>" +
    "                    </tr>" +
    "                   <tr>" +
    '                        <td style="height:20px;"> </td>' +
    "                    </tr>" +
    "                    <tr>" +
    "                        <td>" +
    '                            <table border="0" cellpadding="0" cellspacing="0" style="width:40%; text-align:center; color: #fff; margin-left:auto; margin-right: auto; border-radius:5px;font-size: 14px;">' +
    "                                <tr>" +
    '                                    <td style="width: 10%; min-height: 50px; line-height: 50px;">' +
    '                                         <a href="https://t.me/UpOnlyOfficial" target="_blank"> <img style="width: 25px;" src="https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/icon/telegramm.png" /> </a>' +
    "                                    </td>" +
    '                                    <td style="width: 10%; min-height: 50px; line-height: 50px;">' +
    '                                        <a href="https://twitter.com/UpOnlyOfficial/" target="_blank"> <img style="width: 25px;" src="https://kingdomofservice-prod.s3.eu-central-1.amazonaws.com/icon/twitterr.png" /></a>' +
    "                                    </td>" +
    // '                                    <td style="width: 10%; min-height: 50px; line-height: 50px;">' +
    // '                                        <a href="#" target="_blank"> <img style="width: 30px;" src="https://uponly-prod.s3.eu-central-1.amazonaws.com/icon/discordd.png" /></a>' +
    // "                                    </td>" +
    // '                                    <td style="width: 10%; min-height: 50px; line-height: 50px;">' +
    // '                                        <a href="https://nakamotogames.substack.com" target="_blank"> <img style="width: 20px;" src="https://nakamoto.games/images/icon/icon_subsubstact.png" /></a>' +
    // "                                    </td>" +
    "                                </tr>" +
    "                            </table>" +
    "                        </td>" +
    "                    </tr>" +
    "                </table>" +
    "            </td>" +
    "        </tr>" +
    "    </table>" +
    "</div>"

  return html
}

export {
  sendEmail,
  emailTemplate
}