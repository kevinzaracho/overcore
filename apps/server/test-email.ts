import { emailTransporter } from "./lib/email";

async function main() {
  const response = await emailTransporter.sendMail({
    to: "Kevin Zaracho <kevin.isap99@gmail.com>",
    from: "Mantine Studio <no-reply@kevinzaracho.com>",
    subject: "Test Email",
    text: "This is a test email sent from Mantine Studio server.",
    html: "<h1>This is a test email sent from Mantine Studio server.</h1>",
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
