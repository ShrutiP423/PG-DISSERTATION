import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Fuse from 'fuse.js';
import './AddedTemplates.css';
import { message } from 'antd';
import axios from 'axios';
import CoverPg from '../Template/CoverPg';
import { useAuth } from '../../AuthContext'; // Assuming you're using AuthContext to get userId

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


  return (
    <div className="more-AddedTemplatess">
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
                <Link to={`/Document/${research.AddedTemplatesId}`}>
                  <CoverPg pdfUrl={research.filename} />
                  <p>{research.domain}</p>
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
