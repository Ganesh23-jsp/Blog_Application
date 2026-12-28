import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";

export default function LandingFooter() {
  return (
    <footer className="lfoot">
      <div className="lfoot__grid">
        <div className="lfoot__about">
          <Logo />
          <p>A space for readers and writers to share ideas, discover stories, and connect through meaningful content.</p>
        </div>
        <div>
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/explore">Explore Blogs</Link>
          <a href="/#about">About Us</a>
        </div>
        <div>
          <h3>Account</h3>
          <Link to="/login">Sign In</Link>
          <Link to="/register">Create Account</Link>
          <Link to="/settings/profile">My Profile</Link>
        </div>
        <div>
          <h3>Legal</h3>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </div>
      </div>
      <div className="lfoot__bar">
        <span>© {new Date().getFullYear()} Blogo. All rights reserved.</span>
        <a href="#top" className="lfoot__top">
          Back to top <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
