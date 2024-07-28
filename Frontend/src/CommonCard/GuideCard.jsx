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
//   const researchData = [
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
//           {researchData.map((research) => (
//             <div className="trContent" key={research.id}>
//               <p>{research.content}</p>
//               <p>-by {research.author}</p>
//               <p>-guided by {research.guide}</p>
//               <button>Details</button>
//             </div>
//           ))}
//         </div>
//         <button className="trview_more">View More</button>
//       </div>

//   );
// };

// export default TopResearcher;

import React from 'react';
import  face from '../components/RequestConnection/face.jpg'
import './Guidecard.css';

import { Link } from "react-router-dom";

const GuideCard = () => {
  // Sample data for demonstration
  const researchData = [
    {
      id: 1,
      image: face,
      author: "Prof. (Dr.) Aaravi Shah",
      designation: "Professor",
      college: "MSU",
      studentGuided: '100+',
      department: 'CSE',
      speciality: 'Web development',
      availability: 0,
    },
    {
      id: 2,
      image: face,
      author: "Prof. (Dr.) Aaravi Shah",
      designation: "Professor",
      college: "MSU",
      studentGuided: '100+',
      department: 'CSE',
      speciality: 'Web development',
      availability: 2,
    },
    {
      id: 3,
      image: face,
      author: "Prof. (Dr.) Aaravi Shah",
      designation: "Professor",
      college: "MSU",
      studentGuided: '100+',
      department: 'CSE',
      speciality: 'Web development',
      availability: 3,
    },
    {
      id: 4,
      image: face,
      author: "Prof. (Dr.) Aaravi Shah",
      designation: "Professor",
      college: "MSU",
      studentGuided: '100+',
      department: 'CSE',
      speciality: 'Web development',
      availability: 0,
    }
  ];
  return (
    <div className="top-guides">
      <h2>Our Experts</h2>
      <div className="top-guides-contents">
        {researchData.map((research) => (
          <div className="top-guides-content" key={research.id}>

            <div className='req-guides-img'><img src={research.image} alt={`Research ${research.id}`} className="top-guide-image" /></div>
            <div className="req-guides-details">
              <h6> {research.author}</h6>
              <p><span className="req-guides-detail">Designation: </span> <span>{research.designation}</span></p>
              <p><span className="req-guides-detail">College:</span> <span>{research.college}</span></p>
              <p><span className="req-guides-detail">Department: </span><span>{research.department}</span></p>
              <p><span className="req-guides-detail">Speciality: </span><span>{research.speciality}</span></p>
              <p><span className="req-guides-detail">Guided: </span><span>{research.studentGuided}</span></p>

            </div>
            {research.availability > 0 ? (
              <div>
                <button className="req-guides-connect">Connect</button>
              </div>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <button className="req-guides-disconnect">Connect</button>
                <span style={{ color: 'red', fontSize: 'small', margin: '0' }}>Not available</span>
              </div>
            )}

          </div>
        ))}

      </div>
      <div>
                <button className="faqs-more-faqs">
                    <Link to="/requestguidepage">View More</Link>
                </button>
            </div>
    </div>
  );
};

export default GuideCard;

