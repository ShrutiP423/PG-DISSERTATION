import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../../Template/template.css';
import { useAuth } from '../../../AuthContext';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'
import { message } from 'antd';
import axios from 'axios';

const Template = () => {
  const { userRole, userId } = useAuth()
  const [researchData, setResearchDate] = useState([]);
  // Sample data for demonstration
  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  useEffect(() => {
    fetchTemplate()
  }, [])

  const fetchTemplate = async () => {
    try {
      const template = await axios.get('http://localhost:5000/max/templates')
      setResearchDate(template.data)
    } catch (error) {
      console.log(error)
    }
  }

  const handleViews = async (templateId) => {
    try {
      const templates = await axios.put(`http://localhost:5000/${templateId}/views`)
      if (templates.status === 200) {
        console.log('Updated views')
      }
    } catch (error) {

      console.log(error)
    }
  }

  return (
    <div className="templates">
      <h2>Templates</h2>
      <div className="template-contents">
        {researchData.map((research) => (
          <div className="template-content" key={research.templateId}>
            {userRole === 'Student' ? (
              <Link to={`${userId}/studentdashboard/templates/document/${research.templateId}`} onClick={() => handleViews(research.templateId)}>
                <AdvancedImage cldImg={cld
                  .image(`${research.image}`)
                  .format('auto')
                  .quality('auto')
                  .resize(auto().gravity(autoGravity()).width(300).height(300))}
                  className='template-image' />
                <p>{research.title} {research.views}</p>
              </Link>
            ) : (
              <Link to={`${userId}/mentorprofile/templates/document/${research.templateId}`}>
                <AdvancedImage cldImg={cld
                  .image(`${research.image}`)
                  .format('auto')
                  .quality('auto')
                  .resize(auto().gravity(autoGravity()).width(300).height(300))}
                  className='template-image' />
                <p>{research.title}</p>
              </Link>
            )}

          </div>
        ))}
      </div>
      <div>
        {userRole === 'Guide' ? (
          <Link to={`${userId}/mentorprofile/templates`} className='faqs-more-faqs'>View More</Link>
        ) : (
          <Link to={`${userId}/studentdashboard/templates`} className='faqs-more-faqs'>View More</Link>
        )}


      </div>
    </div>
  );
};

export default Template;
