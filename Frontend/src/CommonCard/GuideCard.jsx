// import React from 'react';
// import './Guidecard.css';
// import img1 from '../assests/techo-home.png'

// const GuideCard = () => {
//   return (
//     <div className='main-bobwork1'>
//       <h2>Our Top Experts</h2>
//       <div className='guide-main'>
//         <div className='guide-card-container'>
//           {/* Render 4 cards */}
//           {[...Array(4)].map((_, index) => (
//             <div className='guide-card' key={index}>
//               <div className='guide-card-content'>
//                 <img src={img1} alt="name" className='guide-img'></img>
//                 <div className="content">
//                   <h4>MSU Teacher</h4>

//                   <div className='pcss'>
//                     <p>Expertise in AI and ML </p>
//                     <p>with experience of 3+ years</p>
//                   </div>
//                   <div className="button-container">
//                     <button className='button'>Details</button>
//                     <button className='button'>Request</button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       </div>
//       <div className='viewmore'>
//         <button className='button-view'>View More</button>
//       </div>
//     </div>
//   );
// }

// export default GuideCard;


// import React from 'react'
// import './TopResearcher.css';

// const TopResearcher = () => {
//   return (
//     <div>
//       <div class="topResearches">
//         <h2>Top Researches</h2>
//         <div class="trContents">
//              <div class="trContent">
//                 <p>Lorem ipsum dolor sit amet consectetur, adipisicing elit. </p>
//                 <p>-by Soumya Sharma</p>
//                 <p>-guided by Abhishek Patel</p>
//                 <button>Details</button>
//              </div>
//              <div class="trContent">
//                 <p>Lorem ipsum dolor sit amet consectetur, adipisicing elit. </p>
//                 <p>-by Soumya Sharma</p>
//                 <p>-guided by Abhishek Patel</p>
//                 <button>Details</button>
//              </div>
//              <div class="trContent">
//                 <p>Lorem ipsum dolor sit amet consectetur, adipisicing elit. </p>
//                 <p>-by Soumya Sharma</p>
//                 <p>-guided by Abhishek Patel</p>
//                 <button>Details</button>
//              </div>
//              <div class="trContent">
//                 <p>Lorem ipsum dolor sit amet consectetur, adipisicing elit. </p>
//                 <p>-by Soumya Sharma</p>
//                 <p>-guided by Abhishek Patel</p>
//                 <button>Details</button>
//              </div>
//         </div>
//             <button class="trview_more">View More</button>

//     </div>
//     </div>
//   )
// }

// export default TopResearcher

// import React from 'react';
// import './TopResearcher.css';

// const TopResearcher = () => {
//   const guideData = [
//     {
//       id: 1,
//       content: "Lorem ipsum dolor sit amet consectetur, adipisicing elit.",
//       author: "Soumya Sharma",
//       guide: "Abhishek Patel"
//     },
//     {
//       id: 2,
//       content: "Lorem ipsum dolor sit amet consectetur, adipisicing elit.",
//       author: "Soumya Sharma",
//       guide: "Abhishek Patel"
//     },
//     {
//       id: 3,
//       content: "Lorem ipsum dolor sit amet consectetur, adipisicing elit.",
//       author: "Soumya Sharma",
//       guide: "Abhishek Patel"
//     },
//     {
//       id: 4,
//       content: "Lorem ipsum dolor sit amet consectetur, adipisicing elit.",
//       author: "Soumya Sharma",
//       guide: "Abhishek Patel"
//     }
//   ];

//   return (

//       <div className="topResearches">
//         <h2>Templates</h2>
//         <div className="trContents">
//           {guideData.map((guide) => (
//             <div className="trContent" key={guide.id}>
//               <p>{guide.content}</p>
//               <p>-by {guide.author}</p>
//               <p>-guided by {guide.guide}</p>
//               <button>Details</button>
//             </div>
//           ))}
//         </div>
//         <button className="trview_more">View More</button>
//       </div>

//   );
// };

// export default TopResearcher;

import React, { useState, useEffect } from 'react';
import './Guidecard.css';
import { useAuth } from '../AuthContext';
import { Link, useNavigate } from "react-router-dom";
import axios from 'axios'
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { byRadius } from "@cloudinary/url-gen/actions/roundCorners";
import GuideProfile from '../components/Guide/GuideProfile';

const GuideCard = () => {
  const { userId, userRole } = useAuth();
  const [department, setDepartment] = useState(null);
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [requestStatus, setRequestStatus] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedGuide, setSelectedGuide] = useState(null);
  const [hasAcceptedGuide, setHasAcceptedGuide] = useState(false); // New state
  const navigate = useNavigate();

  const openModal = (guide) => {
    setSelectedGuide(guide);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedGuide(null);
  };

  // Sample data for demonstration
  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  useEffect(() => {
    const fetchGuides = async () => {
      try {
        let guidesResponse;
        if (userId) {
          const guides = await axios.get(`http://localhost:5000/${userId}/max/department-guides`);
          setGuides(guides.data);
          setLoading(false)
        } else {
          // Fetching all guides if userId is not present
          guidesResponse = await axios.get(`http://localhost:5000/max/guides`);
        }
        const guide = guidesResponse.data
        setGuides(guide);
        setLoading(false);
      } catch (err) {
        console.log(err);
        setLoading(false);
      }
    };

    fetchGuides();
  }, [userId]);
  const handleRequest = async (e, gid) => {
    e.preventDefault();

    if (!userId) {
      navigate('/login'); // Show a message if the user is not logged in

    }

    try {
      // Sending the request to the backend if the user is logged in
      await axios.post(`http://localhost:5000/${userId}/addRequest/${gid}`);
      // Update request status to 'requested' for this guide
      setRequestStatus((prevStatus) => ({
        ...prevStatus,
        [gid]: 'requested',
      }));
      console.log("Request Sent");
    } catch (error) {
      console.error("Error while sending request:", error);
    }
  };

  return (
    <div className="top-guides">
      <h2>Experts</h2>
      <div className="top-guides-contents">
        {guides.map((guide) => (
          <div className="top-guides-content" key={guide.id}>

            <div className='req-guides-img'>
              <AdvancedImage cldImg={cld
                .image(`${guide.image}`)
                .format('auto')
                .quality('auto')
                .resize(auto().gravity(autoGravity()).width(300).height(300))
                .roundCorners(byRadius(2000))} className='navbar-profile' />
            </div>
            <div className="req-guides-details">
              <h6> {guide.name}</h6>
              <p><span className="req-guides-detail">Designation: </span> <span>{guide.qualification}</span></p>
              <p><span className="req-guides-detail">Experience: </span><span>{guide.experience}</span></p>
              <p><span className="req-guides-detail">Speciality: </span><span>{guide.specialization}</span></p>
              <p><span className="req-guides-detail">Guided: </span><span>{guide.guided}</span></p>

            </div>
            <div className="guide-req-btns">
              <button onClick={() => openModal(guide)} className="req-guides-connect">Profile</button>
              {guide.availability > 0 ? (
                userRole === 'Student' ? (
                  <div>
                    <button className="req-guides-connect" onClick={(e) => handleRequest(e, guide.userId)}>Connect</button>
                  </div>
                ) : (
                  <button className="req-guides-disconnect">Connect</button>
                )

              ) : (<>
                <div style={{ textAlign: 'center' }}>
                  <button className="req-guides-disconnect">Connect</button>

                </div>
              </>)}
            </div>
            <div className='req-guides-availability'>
              {guide.availability === 0 ? (
                <span style={{ color: 'red', fontSize: 'small', margin: '0' }}>Not available</span>
              ) : (
                <span style={{ color: 'red', fontSize: 'small', margin: '0' }}></span>
              )}
            </div>
            <div>

            </div>
          </div>
        ))}

      </div>
      <div>
        {userRole === 'Student' ? (
          <Link to={`${userId}/studentdashboard/requestguidepage`} className='faqs-more-faqs'>View More</Link>
        ) : (
          <Link to={`${userId}/mentorprofile/requestguidepage`} className='faqs-more-faqs'>View More</Link>
        )}

      </div>
      {isModalOpen && selectedGuide && (
        <GuideProfile
          isOpen={isModalOpen}
          closeModal={closeModal}
          userId={selectedGuide.userId}
          name={selectedGuide.name}
        />
      )}
    </div>
  );
};

export default GuideCard;

