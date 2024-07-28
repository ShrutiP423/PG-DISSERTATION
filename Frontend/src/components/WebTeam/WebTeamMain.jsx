// WebTeamMain.jsx
import React from 'react';
import "./Webteam.css";
import img1 from "../../assests/techo-home.png";
import { FaLinkedin, FaFacebook, FaInstagram, FaTwitter } from "react-icons/fa";

<link
  rel="stylesheet"
  href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/css/all.min.css"
/>
const WebTeamMain = () => {
  const members = [
    {
      name: "Shruti Patel",
      image: "",
      profile: "",
      sname: "Shruti",
      role:"Lead Developer",
      description:"Shruti is the mastermind behind our codebase, ensuring everything runs smoothly."
    },

    {
      name: "Dhrumi Patel",
      image: "",
      profile: "",
      sname: "Dhrumi",
      role:"UI/UX Designer",
      decription:"Dhrumi creates intuitive and beautiful designs that enhance user experience."
    },
    {
      name: "Krisha Desai",
      image: "",
      profile: "",
      sname: "Krisha",
      role:"Backend Developer",
      description:"Krisha ensures our servers are fast, reliable, and secure."
    },
    {
      name: "Vidhi Patel",
      image: "",
      profile: "",
      sname: "Vidhi",
      role:"Project Manager",
      description:"Vidhi keeps our projects on track and ensures timely delivery."
    },
    
  ];
  /**<div className='web-main-bg'>
    {members.map((person, index) => (
      <div className="card" key={index}>
        <img src={img1} alt={person.name} />
        <div className="content">
          <p className="title">{person.name}<br /></p>
          <hr></hr>
          <ul className="sci">
            <li>
              <a href="www.linkedin.com/sakshijethwa/">
              <FaLinkedin />&nbsp;Profile
              </a>
            </li>
          </ul>
        </div>
      </div>
    ))}
</div> */
  return (
    <div class="team-container">
    <h2 class="team-heading">Meet Our Team</h2>
    <div class="team-members">
        <div class="team-member">
            <img src="https://miro.medium.com/v2/resize:fit:828/format:webp/1*I6InrVksctU3wn14LAsHAA@2x.jpeg" alt="Member Name" class="member-image"/>
            <h3 class="member-name">Shruti Patel</h3>
            <p class="member-role">Lead Developer</p>
            <p class="member-description">Shruti is the mastermind behind our codebase, ensuring everything runs smoothly.</p>
            <div class="member-social">
                <a href="#" class="social-icon"><i class="fab fa-facebook-f"></i></a>
                <a href="#" class="social-icon"><i class="fab fa-twitter"></i></a>
                <a href="#" class="social-icon"><i class="fab fa-linkedin-in"></i></a>
            </div>
        </div>
        <div class="team-member">
            <img src="https://miro.medium.com/v2/resize:fit:828/format:webp/1*I6InrVksctU3wn14LAsHAA@2x.jpeg" alt="Member Name" class="member-image"/>
            <h3 class="member-name">Dhrumi Patel</h3>
            <p class="member-role">UI/UX Designer</p>
            <p class="member-description">Dhrumi creates intuitive and beautiful designs that enhance user experience.</p>
            <div class="member-social">
                <a href="#" class="social-icon"><i class="fab fa-facebook-f"></i></a>
                <a href="#" class="social-icon"><i class="fab fa-twitter"></i></a>
                <a href="#" class="social-icon"><i class="fab fa-linkedin-in"></i></a>
            </div>
        </div>
        <div class="team-member">
            <img src="https://miro.medium.com/v2/resize:fit:828/format:webp/1*I6InrVksctU3wn14LAsHAA@2x.jpeg" alt="Member Name" class="member-image"/>
            <h3 class="member-name">Krisha Desai</h3>
            <p class="member-role">Backend Developer</p>
            <p class="member-description">Krisha ensures our servers are fast, reliable, and secure.</p>
            <div class="member-social">
                <a href="#" class="social-icon"><i class="fab fa-facebook-f"></i></a>
                <a href="#" class="social-icon"><i class="fab fa-twitter"></i></a>
                <a href="#" class="social-icon"><i class="fab fa-linkedin-in"></i></a>
            </div>
        </div>
        <div class="team-member">
            <img src="https://miro.medium.com/v2/resize:fit:828/format:webp/1*I6InrVksctU3wn14LAsHAA@2x.jpeg" alt="Member Name" class="member-image"/>
            <h3 class="member-name">Vidhi Patel</h3>
            <p class="member-role">Project Manager</p>
            <p class="member-description">Vidhi keeps our projects on track and ensures timely delivery.</p>
            <div class="member-social">
                <a href="#" class="social-icon"><i class="fab fa-facebook-f"></i></a>
                <a href="#" class="social-icon"><i class="fab fa-twitter"></i></a>
                <a href="#" class="social-icon"><i class="fab fa-linkedin-in"></i></a>
            </div>
        </div>
    </div>
</div>
  );
};

export default WebTeamMain;
