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
    <div className="team-container">
    <h2 className="team-heading">Meet Our Team</h2>
    <div className="team-members">
        <div className="team-member">
            <img src="https://tse3.mm.bing.net/th?id=OIP.Mp2MXKZymaWo71aYiJSXLQHaDt&pid=Api&P=0&h=180" alt="Member Name" className="member-image"/>
            <h3 className="member-name">Shruti Patel</h3>
            <p className="member-role">Lead Developer</p>
            <p className="member-description">Shruti is the mastermind behind our codebase, ensuring everything runs smoothly.</p>
            <div className="member-social">
                <a href="#" className="social-icon"><i className="fab fa-facebook-f"></i></a>
                <a href="#" className="social-icon"><i className="fab fa-twitter"></i></a>
                <a href="#" className="social-icon"><i className="fab fa-linkedin-in"></i></a>
            </div>
        </div>
        <div className="team-member">
            <img src="https://tse1.mm.bing.net/th?id=OIP.L--ejAMtEYclobboenz2FgHaE8&pid=Api&P=0&h=180" alt="Member Name" className="member-image"/>
            <h3 className="member-name">Dhrumi Patel</h3>
            <p className="member-role">UI/UX Designer</p>
            <p className="member-description">Dhrumi creates intuitive and beautiful designs that enhance user experience.</p>
            <div className="member-social">
                <a href="#" className="social-icon"><i className="fab fa-facebook-f"></i></a>
                <a href="#" className="social-icon"><i className="fab fa-twitter"></i></a>
                <a href="#" className="social-icon"><i className="fab fa-linkedin-in"></i></a>
            </div>
        </div>
        <div className="team-member">
            <img src="https://tse4.mm.bing.net/th?id=OIP.arpN1vONDB6c3TxGVj-G7gHaFJ&pid=Api&P=0&h=180" alt="Member Name" className="member-image"/>
            <h3 className="member-name">Krisha Desai</h3>
            <p className="member-role">Backend Developer</p>
            <p className="member-description">Krisha ensures our servers are fast, reliable, and secure.</p>
            <div className="member-social">
                <a href="#" className="social-icon"><i className="fab fa-facebook-f"></i></a>
                <a href="#" className="social-icon"><i className="fab fa-twitter"></i></a>
                <a href="#" className="social-icon"><i className="fab fa-linkedin-in"></i></a>
            </div>
        </div>
        <div className="team-member">
            <img src="https://miro.medium.com/v2/resize:fit:828/format:webp/1*I6InrVksctU3wn14LAsHAA@2x.jpeg" alt="Member Name" className="member-image"/>
            <h3 className="member-name">Vidhi Patel</h3>
            <p className="member-role">Project Manager</p>
            <p className="member-description">Vidhi keeps our projects on track and ensures timely delivery.</p>
            <div className="member-social">
                <a href="#" className="social-icon"><i className="fab fa-facebook-f"></i></a>
                <a href="#" className="social-icon"><i className="fab fa-twitter"></i></a>
                <a href="#" className="social-icon"><i className="fab fa-linkedin-in"></i></a>
            </div>
        </div>
    </div>
</div>
  );
};

export default WebTeamMain;
