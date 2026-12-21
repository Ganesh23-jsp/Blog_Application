import LandingFooter from "../landing/LandingFooter";
import LandingNav from "../landing/LandingNav";

// Store the content for the Privacy Policy and Terms of Service pages
const PAGES = {
  privacy: {
    title: "Privacy Policy",
    intro: "This is a plain-language template. Have it reviewed and adapted before you rely on it.",
    sections: [
      ["What we collect", "Your username, email address and password (stored only as a one-way hash), plus the stories, Pulses, comments, likes and bookmarks you create."],
      ["How we use it", "To run your account, show your content to other readers, send password reset codes and keep the service secure."],
      ["Who can see it", "Your username and the content you publish are visible to other readers. Your email address and bookmarks are private."],
      ["Your choices", "You can edit or delete your stories at any time and change your password in Settings. Ask us to delete your account if you want to leave."],
    ],
  },
  terms: {
    title: "Terms of Service",
    intro: "This is a plain-language template. Have it reviewed and adapted before you rely on it.",
    sections: [
      ["Your account", "Keep your password private. You are responsible for what happens under your account."],
      ["Your content", "You own what you write. By publishing it on Blogo you allow us to display it to other readers."],
      ["Be kind", "Don't post unlawful, hateful or harmful content. We may remove content or suspend accounts that break these rules."],
      ["Changes", "We may update these terms from time to time. Continuing to use Blogo means you accept the updated terms."],
    ],
  },
};

export default function Legal({ page }) {
  // Select the legal page content based on the page prop
  const content = PAGES[page];
  return (
    <div className="landing">
      <LandingNav />
      <main className="legal">
        <p className="kicker">Legal</p>
        <h1>{content.title}</h1>
        <p className="section-lead">{content.intro}</p>

        {/* Render each legal section using its heading and description */}
        {content.sections.map(([heading, text]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
      </main>
      <LandingFooter />
    </div>
  );
}
