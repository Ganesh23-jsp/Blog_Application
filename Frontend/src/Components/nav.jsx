import React from "react";
import { NavLink } from "react-router-dom";
import { UserRound  } from "lucide-react";
import "../Style/Nav.css";

function Nav() {
  return (
    <header className="navbar">
      <div className="nav-logo">
        <NavLink to="/" end className="logo">
          BlogSpace
        </NavLink>
      </div>

      <nav className="nav-links">
        <NavLink to="/" end>
          Home
        </NavLink>

        <NavLink to="/explore">
          Explore
        </NavLink>

        <NavLink to="/myblog">
          My Blog
        </NavLink>
      </nav>

      <div className="nav-actions">
        {sessionStorage.getItem("token") ?(
          <button className="search-btn" aria-label="Search">
            <UserRound size={25} className="profile"/>
          </button> ) : (
          <NavLink to="/login" className="login-btn">
            Login
          </NavLink> )
        }
      </div>
    </header>
  );
}

export default Nav;
