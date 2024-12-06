import React, { useContext } from "react";
import { Link } from 'react-router-dom';
// import Heading from "../Headings/Heading";
import MSU_logo from '../../assests/footer_msu_logo.png'

import "./footer.css";
import { useAuth } from "../../AuthContext";

function Footer() {
  const {userId, userRole} = useAuth()
  return (
    <>
      <section className="container-fluid" id="footer">
        <footer className="row container-fluid Parent_Footer">
          {/* <!-- NewsLetter : column 1 --> */}

          <div className="footer_Item col-sm-6 col-lg-4" id="footer_div_image">
            <div className="footer_msu_logo">
              <a href="https://www.msubaroda.ac.in/" target="_blank">
                <img
                  id="img_msulogo"
                  src={MSU_logo}
                  alt="Faculty of Technology & Engineering"
                />
              </a>
            </div>

            <div className="footer_social_media">
              <ul className="media_icons">

                <li>
                  <a
                    href=""
                    target="_blank"
                  >
                    <i className="fa-brands fa-youtube social"></i>
                  </a>
                </li>

                <li>
                  <a
                    href=""
                    target="_blank"
                  >
                    <i className="fa-brands fa-linkedin-in social"></i>
                  </a>
                </li>

                <li>
                  <a href="" target="_blank">
                    <i className="fa-brands fa-twitter social"></i>
                  </a>
                </li>

              </ul>
            </div>
          </div>
          {/* <!-- Msu Logo and Social Media Icon : column 2 --> */}
          <div
            className="footer_Item col-sm-12 col-lg-4"
            id="footer_div_contact">

            <div className="header_ft">
              <h2 className="footer_header" id="head_CI">
                USEFUL LINKS
              </h2>
            </div>
            <div className="Parent_Footer_Col3">
              <div className="footer_InDetail location">
                <div>
                  {userRole === 'Student' ? (
                    <Link to={`${userId}/studentdashboard/requestguidepage`}><span className="nav__link dropdown__button">
                      Experts
                    </span></Link>
                  ) : (
                    <Link to={`${userId}/mentorprofile/requestguidepage`}><span className="nav__link dropdown__button">
                      Experts
                    </span></Link>
                  )}

                </div>
              </div>

              <div className="footer_InDetail email">
                <div>
                  {userRole === 'Guide' ? (
                    <Link to={`${userId}/mentorprofile/topics`}>
                      <span className="nav__link dropdown__button">   Trending Topics </span></Link>
                  ) : (
                    <Link to={`${userId}/studentdashboard/topics`}>
                      <span className="nav__link dropdown__button">  Trending Topics   </span></Link>
                  )}
                </div>
              </div>

              <div className="footer_InDetail Phone_div phoneno">
                <div>
                  {userRole === 'Guide' ? (
                    <Link to={`${userId}/mentorprofile/past-dissertations`}>
                      <span className="nav__link dropdown__button"> Pastworks </span></Link>
                  ) : (
                    <Link to={`${userId}/studentdashboard/past-dissertations`}>
                      <span className="nav__link dropdown__button">Pastworks   </span></Link>
                  )}
                </div>
              </div>

              <div className="footer_InDetail">
                <div>
                  {userRole === 'Guide' ? (
                    <Link to={`${userId}/mentorprofile/templates`} ><span className="nav__link dropdown__button">
                      Templates
                      {/* <span className="material-symbols-rounded dropdown__arrow"> expand_more </span> */}
                    </span></Link>
                  ) : (
                    <Link to={`${userId}/studentdashboard/templates`}><span className="nav__link dropdown__button">
                      Templates
                      {/* <span className="material-symbols-rounded dropdown__arrow"> expand_more </span> */}
                    </span></Link>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* <!-- Contact , WebTeam : column 3 --> */}



          {/* <div
            className="footer_Item col-sm-6 col-lg-4"
            id="footer_div_newsLetter">
            <div className="header_ft">
              <h2 className="footer_header" id="head_NL">
                NEWS LETTER
              </h2>
            </div>
            <div className="Parent_Footer">
              <p id="newsletter_info">
                By subscribing to our mailing list you will always be updated
                with the latest news from us.
              </p>
            </div>

            <div>
              <div id="footer_form" className="Parent_Footer">
                <div id="div_mail">
                  <input
                    type="email"
                    placeholder="Enter Email Address"
                    name="email"
                    id="email-textbox"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    id="send"
                    className="footer_btn"
                  >
                    Subscribe
                  </button>
                </div>
              </div>
            </div>
            <div id="div_teambtn" className="webteam_btn">
              <a href="/webteam">
                <button className="footer_btn" id="webTeamBtn">
                  WebTeam
                </button>
              </a>
            </div>
          </div> */}



        </footer>
        <div className="copy-right">
          <h6>
            @2024 Website name. All rights reserved.
          </h6>

        </div>
      </section>
    </>
  );
}

export default Footer;
