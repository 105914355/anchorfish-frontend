import anchorfishLogo from "../assets/Anchorfish.svg";
import { SunIcon, MoonIcon } from "../components/Icons.jsx";
import Avatar from "./Avatar.jsx";

const navItems = ["home", "about", "help"];

// user: the logged-in user, or null when logged out.
function Navbar({ activePage, onToggleTheme, currentTheme, user }) {
  return (
    <header className="top-bar">
      <a className="brand" href="#home" aria-label="Have I Been Phished home">
        <img src={anchorfishLogo} alt="" />
        <span>Have I Been Phished</span>
      </a>

      <div className="top-bar-actions">
        <button className="theme-button" type="button" aria-label={currentTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"} onClick={onToggleTheme}>
          {currentTheme === "dark" ? <SunIcon /> : <MoonIcon />}
        </button>
        <span className="top-bar-divider" aria-hidden="true" />
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <a
              className={`nav-link${activePage === item ? " active" : ""}`}
              href={`#${item}`}
              aria-current={activePage === item ? "page" : undefined}
              key={item}
            >
              {item[0].toUpperCase() + item.slice(1)}
            </a>
          ))}
        </nav>
        <span className="top-bar-divider login-divider" aria-hidden="true" />
        {/* Logged in: the avatar links to Account. Logged out: Log in. */}
        {user ? (
          <a
            className="avatar-link"
            href="#account"
            aria-label="Your account"
            aria-current={activePage === "account" ? "page" : undefined}
          >
            <Avatar />
          </a>
        ) : (
          <a className="login-button" href="#login">
            Log in
          </a>
        )}
      </div>
    </header>
  );
}

export default Navbar;
