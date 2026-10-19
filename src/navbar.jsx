
import { useState } from "react";
import { FaBars } from "react-icons/fa";

const Navbar = () => {
    const [showLinks, setShowLinks] = useState(false);

    const toggleLinks = () => {
        setShowLinks(!showLinks);
    };

    return (
        <nav>
            <div className="nav-center">
                <div className="nav-header">
                    <a href="#home" className="logo">
                        <img
                            src="/anchorfishlogo.png"
                            alt="Anchorfish Studios Logo"
                        />
                    </a>

                    <button
                        className="nav-toggle"
                        onClick={toggleLinks}
                        aria-label="Toggle navigation"
                    >
                        <FaBars />
                    </button>
                </div>

                <div className={`links-container ${showLinks ? "show-container" : ""}`}>
                    <ul className="links">
                        <li><a href="#home">Home</a></li>
                        <li><a href="#about">About</a></li>
                        <li><a href="#help">Help</a></li>
                    </ul>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
