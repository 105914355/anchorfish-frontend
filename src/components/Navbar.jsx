import anchorfishLogo from "../assets/Anchorfish.svg";
import sunIcon from "../assets/Sun.svg";

const navItems = ["home", "about", "help"];

function Navbar({ activePage }) {
  return (
    <header className="top-bar">
      <a className="brand" href="#home" aria-label="Have I Been Phished home">
        <img src={anchorfishLogo} alt="" />
        <span>Have I Been Phished</span>
      </a>

      <div className="top-bar-actions">
        <button className="theme-button" type="button" aria-label="Dark mode">
          <img src={sunIcon} alt="" />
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
        <a className="login-button" href="#login">
          Log in
        </a>
      </div>
    </header>
  );
}

export default Navbar;
