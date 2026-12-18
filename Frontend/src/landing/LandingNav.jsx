import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Logo from "../components/Logo";

export default function LandingNav() {
  return (
    <header className="lnav">
      <div className="lnav__inner">
        <Link to="/" className="lnav__brand" aria-label="Blogo home">
          <Logo />
        </Link>
        <nav className="lnav__links" aria-label="Page sections">
          <a href="/#top">Home</a>
          <Link to="/explore">Explore</Link>
          <a href="/#about">About</a>
          <a href="/#demo">Demo</a>
        </nav>
        <div className="lnav__actions">
          <Link to="/login" className="lnav__signin">
            Sign In
          </Link>
          <Link to="/register" className="btn btn--blue">
            Get Started <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
