import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Fuse from 'fuse.js';
import './template.css';
import { message } from 'antd';
import axios from 'axios';
import { useAuth } from '../../AuthContext'; // Assuming you're using AuthContext to get userId
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react'

const Template = () => {
  const { userId } = useAuth();  // Assuming userId corresponds to adminId
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]); // To store the results after clicking search
  const [researchData, setResearchDate] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  

  useEffect(() => {
    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });
    fetchTemplate();
  }, [userId]);  // Fetch templates based on adminId

  const fetchTemplate = async () => {
    try {
      const response = await axios.get('http://localhost:5000/show/templates');
      const allTemplates = response.data;

      // Filter templates by adminId (userId)
      const filteredTemplates = allTemplates.filter(template => template.adminId === userId);
      setResearchDate(filteredTemplates);
      setFilteredData(filteredTemplates);  // Set initial filtered data to display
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
        <div className='templates-search'>
          <form onSubmit={handleSearch}>
            <input
              type="search"
              placeholder="Search"
              className="template-search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit" className="template-search-btn">Search</button>
          </form>
        </div>
      </div>

      <div className='templates-below'>
        <div className="templates">
          <div className="template-contents">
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

export default Template;
