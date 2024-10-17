import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import "./Sidebar.css";
import { IoIosArrowDropright, IoIosArrowDropleftCircle } from "react-icons/io";

const Sidebar = ({ sidebarData }) => {
  const [active, setActive] = useState(false)
  const location = useLocation();


  const isActive = () => {
     setActive(!active)
  };

  const handleSubMenuClose = () => {
    setIsSubMenuOpen(false);
    setSubMenuTitle("");
  };

  return (
    <div className={active ? 'header' : 'header-mobile'}>
       <div className="menu-icon" onClick={isActive}>
        {!active ? <IoIosArrowDropright className="menu"/> : <IoIosArrowDropleftCircle className="menu"/> }
      </div>
      <nav>
        <ul className={active ? "ul-item" : 'ul-item oicon'}>
          {sidebarData.map((data)=>
            <li>
              <Link to={data.path} className="icon">{data.icon} </Link>
              <Link to={data.path} className="text">{data.text}</Link>
            </li>
          )}
        </ul>
      </nav>  
     
    </div>
  );
};

export default Sidebar;

