import { Link, NavLink, useLocation } from "react-router";
import anchorfishLogo from "../assets/Anchorfish.svg";
import { SunIcon, MoonIcon } from "../components/Icons.jsx";
import Avatar from "./Avatar.jsx";

const navItems = ["home", "about", "help"];

// user: the logged-in user, or null when logged out.
function Navbar({ onToggleTheme, currentTheme, user }) {
  const { pathname } = useLocation();
  return (
    <header className="top-bar">
      <Link className="brand" to="/" aria-label="Have I Been Phished home">
        <img src={anchorfishLogo} alt="" />
        <span>Have I Been Phished</span>
      </Link>

      <div className="top-bar-actions">
        <button className="theme-button" type="button" aria-label={currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={onToggleTheme}>
          {currentTheme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
        <span className="top-bar-divider" aria-hidden="true" />
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            // NavLink marks the current page with the "active" class and aria-current
            <NavLink className="nav-link" to={item === "home" ? "/" : `/${item}`} end key={item}>
              {item[0].toUpperCase() + item.slice(1)}
            </NavLink>
          ))}
        </nav>
        <span className="top-bar-divider login-divider" aria-hidden="true" />
        {/* Logged in: the avatar links to Account. Logged out: Log in. */}
        {user ? (
          <NavLink className="avatar-link" to="/account" aria-label="Your account">
            <Avatar name={user.username} />
          </NavLink>
        ) : (
          <Link className="login-button" to="/login" state={{ from: pathname }}>
            Log in
          </Link>
        )}
      </div>
    </header>
  );
}

export default Navbar;
