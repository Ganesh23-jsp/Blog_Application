const transporter = {
    async sendMail({ from, to, subject, text }) {
        const response = await fetch("https://api.brevo.com/v3/smtp/email", {
            method: "POST",
            headers: {
                accept: "application/json",
                "content-type": "application/json",
                "api-key": process.env.BREVO_API_KEY
            },
            body: JSON.stringify({
                sender: { email: from },
                to: [{ email: to }],
                subject,
                textContent: text
            })
        });

        if (!response.ok) {
            const details = await response.text();
            throw new Error(`Brevo error ${response.status}: ${details}`);
        }

        return response.json();
    }
};

export default transporter;