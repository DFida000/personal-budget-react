import { NavLink } from "react-router-dom";

function Menu() {
  return (
    <nav
      role="navigation"
      aria-label="Main menu"
      itemScope
      itemType="http://schema.org/SiteNavigationElement"
    >
      <ul>
        <li>
          <NavLink itemProp="url" to="/" end>
            Home
          </NavLink>
        </li>
        <li>
          <NavLink to="/about">About</NavLink>
        </li>
        <li>
          <NavLink to="/login">Login</NavLink>
        </li>
        <li>
          <a href="https://google.com">Google</a>
        </li>
      </ul>
    </nav>
  );
}

export default Menu;
