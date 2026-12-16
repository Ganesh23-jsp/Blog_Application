import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { UserRound  } from "lucide-react";
import "../Style/Nav.css";

function Nav() {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");
  const navigate = useNavigate();

  async function toggleProfile() {
    if (isProfileOpen) {
      setIsProfileOpen(false);
      return;
    }

    setIsProfileOpen(true);
    setProfileError("");
    if (profile) {
      return;
    }

    const token = sessionStorage.getItem("token");
    if (!token) {
      setProfileError("Please log in to view your profile.");
      return;
    }

    setProfileLoading(true);
    try {
      const response = await fetch("/api/users/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        setProfileError(data.message || "Unable to load your profile.");
        return;
      }

      setProfile(data.user);
    } catch {
      setProfileError("Unable to reach the server. Please try again.");
    } finally {
      setProfileLoading(false);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem("token");
    window.dispatchEvent(new Event("auth-change"));
    setProfile(null);
    setIsProfileOpen(false);
    navigate("/");
  }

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
        {sessionStorage.getItem("token") ? (
          <div className="profile-menu">
            <button
              className="search-btn profile-toggle"
              type="button"
              aria-label="Open profile"
              aria-expanded={isProfileOpen}
              aria-controls="profile-panel"
              onClick={toggleProfile}
            >
              {profile?.profileImage ? (
                <img className="profile profile-avatar" src={profile.profileImage} alt="" />
              ) : (
                <UserRound size={25} className="profile" />
              )}
            </button>
            {isProfileOpen && (
              <section className="profile-panel" id="profile-panel" aria-label="User profile">
                {profileLoading && <p>Loading profile...</p>}
                {profileError && <p className="profile-error" role="alert">{profileError}</p>}
                {profile && (
                  <div className="profile-details">
                    <h2>{profile.username}</h2>
                    <p>{profile.email}</p>
                    {profile.bio && <p>{profile.bio}</p>}
                  </div>
                )}
                <button className="logout-btn" type="button" onClick={handleLogout}>
                  Log out
                </button>
              </section>
            )}
          </div>
        ) : (
          <NavLink to="/login" className="login-btn">
            Login
          </NavLink>
        )}
      </div>
    </header>
  );
}

export default Nav;
