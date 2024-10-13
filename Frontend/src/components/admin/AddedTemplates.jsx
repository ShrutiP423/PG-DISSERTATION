import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Fuse from 'fuse.js';
import './AddedTemplates.css';
import { message } from 'antd';
import axios from 'axios';
import { useAuth } from '../../AuthContext'; // Assuming you're using AuthContext to get userId
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'

const AddedTemplates = () => {
  const { userId } = useAuth(); // Get the admin's userId
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]); // To store the results after clicking search
  const [researchData, setResearchData] = useState([]); // Corrected 'setResearchDate' to 'setResearchData'

  // Fetch templates when the component mounts
  useEffect(() => {
    fetchAddedTemplates();
  }, [userId]); // Fetch templates whenever userId changes

  const fetchAddedTemplates = async () => {
    try {
      const response = await axios.get('http://localhost:5000/show/templates');
      // Filter templates based on adminId
      const filteredTemplates = response.data.filter(template => template.adminId === userId);
      setResearchData(filteredTemplates);
    } catch (error) {
      message.error('Error fetching templates: ' + error);
    }
  };
  const handleBack = () => {
    window.history.back(); 
};
const handleDelete = ()=>{

}

const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });


  return (
    <div className="common-pg-contents">
      <div className="AddedTemplatess-above">
        <div className="AddedTemplatess-head">
          <h2>Added Templates</h2>
        </div>

        <div className="templates_button">
          <button className="back-button" onClick={handleBack}>Back</button>
          <Link to='/templates/add'><button className="add-tool-button">Add Templates</button></Link>
        </div>
      </div>

      <div className="AddedTemplatess-below">
        <div className="AddedTemplatess">
          <div className="AddedTemplates-contents">
            {(searchResults.length > 0 ? searchResults : researchData).map((research) => (
              <div className="AddedTemplates-content" key={research.AddedTemplatesId}>
                <Link to={`/Document/${research.templateId}`}>
                  {/* <CoverPg pdfUrl={research.filename} /> */}
                  <AdvancedImage cldImg={cld
                    .image(`${research.image}`)
                    .format('auto')
                    .quality('auto')
                    .resize(auto().gravity(autoGravity()).width(300).height(300))}
                   className='add-template-image' />
                  <p>{research.title}</p>
                  <p>{research.domain}</p>
                </Link>
                <button className='del-templates-btn' onClick={()=>handleDelete}>Delete</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddedTemplates;
