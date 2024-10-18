import React, { useState } from 'react'
import './studentcard.css'
import { Link } from 'react-router-dom'
import axios from 'axios';
import { IoMdPeople } from 'react-icons/io'
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { byRadius } from "@cloudinary/url-gen/actions/roundCorners";
import { useAuth } from '../AuthContext';

const StudentCard = ({ profile, name, desc, img, title, id, views, pg }) => {

  const MAX_LENGTH = 150;
  const [isExpanded, setIsExpanded] = useState(false);
  const {userRole, userId} = useAuth()
  console.log(profile)
  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  const toggleExpansion = () => {
    setIsExpanded((prevState) => !prevState);
  };

  const handleView = async () => {
    try {
      const viewRes = await axios.put(`http://localhost:5000/dissertation/${id}/views`)
      if (!viewRes) {
        console.log('Error')
      }
    } catch (error) {
      console.error('Error in update:', error);
    }
  }

  return (
    <div className="wrapper_p">
      <div className="card-img">
        <AdvancedImage cldImg={cld
          .image(`${profile}`)
          .format('auto')
          .quality('auto')
          .resize(auto().gravity(autoGravity()).width(500).height(500))} id='dcover-profile' />
      </div>
      <div className="text-container">
        <h1><Link to={`${id}/pastwork`}>{title}</Link></h1>
        {/* <span>
          {isExpanded ? desc : `${desc.slice(0, MAX_LENGTH)}...`}
        </span>
        &nbsp;
        <span onClick={toggleExpansion} className='past-work-more'>
          {isExpanded ? "Show Less" : "Show More"}
        </span> */}
        <div className="flex">
          {pg === 'home' ? (
             userRole === 'Student' ? (
              <Link to={`${userId}/studentdashboard/past-dissertations/${id}/pastwork`} className='p_button' onClick={handleView}>View </Link>
            ) : (
              <Link to={`${userId}/mentorprofile/past-dissertations/${id}/pastwork`} className='p_button' onClick={handleView}>View </Link>
            )

          ): (
          <Link to={`${id}/pastwork`} className='p_button' onClick={handleView}>View</Link>
          )}

        </div>

        <div className="creator">
          <img src={img} alt="Avatar of Jules Wyvern" />
          <p>Creation of <a href="#">{name}</a></p>
        </div>
        <div className="past-work-views">
          <p><IoMdPeople /> {views} views</p>
        </div>
      </div>
    </div >
  )
}

export default StudentCard
