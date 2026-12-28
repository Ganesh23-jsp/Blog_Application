
const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

export const mailConfigStatus = () => ({
    apiKey: Boolean(process.env.BREVO_API_KEY),
    sender: Boolean(process.env.EMAIL_USER)
});

export default transporter;
