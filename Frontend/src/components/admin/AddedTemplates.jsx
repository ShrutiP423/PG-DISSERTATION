import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './AddedTemplates.css';
import { message } from 'antd';
import axios from 'axios';
import { useAuth } from '../../AuthContext'; // Assuming AuthContext gives access to the logged-in user's ID
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import { IoIosArrowBack } from 'react-icons/io';

const AddedTemplates = () => {
  const { userId } = useAuth();
  const [researchData, setResearchData] = useState([]);
  const navigate = useNavigate();
  const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

  useEffect(() => {
    fetchTemplate();
  }, [userId]);

  const fetchTemplate = async () => {
    try {
      const response = await axios.get('http://localhost:5000/show/templates');
      const allTemplates = response.data;

      const filteredTemplates = allTemplates.filter(template => template.adminId === userId);

      setResearchData(filteredTemplates);
    } catch (error) {
      console.error('Error fetching templates: ' + error);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleAddTemplate = () => {
    navigate('/admin/templates/add');
  };

  return (
    <div className="AddedTemplates common-pg-contents">
      <div className='AddedTemplates-above'>
        <div className="back-arrow-div" >
          <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span></div>
        <div className='AddedTemplates-head'>
          <h2>Added Templates</h2>
          <div className="templates_button">
            {/* <button className="back-button" onClick={handleBack}>Back</button> */}
            <Link to='templates/add'><button className="add-tool-button">Add Templates</button></Link>
          </div>
        </div>


      </div>

      <div className='AddedTemplates-below'>
        <div className="AddedTemplates-list">
          <div className="AddedTemplates-contents">
            {researchData.map((research) => (
              <div className="AddedTemplates-content" key={research.templateId}>
                <Link to={`document/${research.templateId}`}>
                  <AdvancedImage
                    cldImg={cld
                      .image(`${research.image}`)
                      .format('auto')
                      .quality('auto')
                      .resize(auto().gravity(autoGravity()).width(300).height(300))}
                    className='AddedTemplates-image'
                  />
                  <p>{research.title}</p>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddedTemplates;
