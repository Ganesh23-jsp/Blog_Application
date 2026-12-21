
const BREVO_URL = "https://api.brevo.com/v3/smtp/email";
// Configuration
export const mailConfigStatus = () => ({
    apiKey: Boolean(process.env.BREVO_API_KEY),
    sender: Boolean(process.env.EMAIL_USER)
});
// Send email using Brevo (formerly Sendinblue) SMTP API.
const transporter = {
    async sendMail({ from, to, subject, text }) {
        const apiKey = process.env.BREVO_API_KEY;
        const sender = from || process.env.EMAIL_USER;

        if (!apiKey) {
            throw new Error("BREVO_API_KEY is not set on the server");
        }
        if (!sender) {
            throw new Error("EMAIL_USER (the verified sender address) is not set on the server");
        }

        let response;
        try {
            response = await fetch(BREVO_URL, {
                method: "POST",
                headers: {
                    accept: "application/json",
                    "content-type": "application/json",
                    "api-key": apiKey
                },
                body: JSON.stringify({
                    sender: { email: sender, name: process.env.EMAIL_FROM_NAME || "Blogo" },
                    to: [{ email: to }],
                    subject,
                    textContent: text
                }),
                signal: AbortSignal.timeout(15000)
            });
        } catch (error) {
            throw new Error(`Could not reach Brevo (${error.message})`);
        }

        if (!response.ok) {
            const details = await response.text();
            const error = new Error(`Brevo error ${response.status}: ${details}`);
            error.status = response.status;
            throw error;
        }

        return response.json();
    }
};

export default transporter;
