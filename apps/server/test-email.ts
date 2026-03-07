import { sendEmail } from "./lib/email";

async function main() {
  const response = await sendEmail({
    to: "kevin.isap99@gmail.com",
    subject: "Test Email",
    text: "This is a test email sent from Overcore server.",
    html: "<h1>This is a test email sent from Overcore server.</h1>",
  });

  console.log(response);
}

main()
  .then(() => {
    console.log("Email sent successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
