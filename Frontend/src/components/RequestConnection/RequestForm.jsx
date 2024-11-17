import React, { useState, useEffect } from 'react';
import './RequestForm.css';
import { CiEdit } from "react-icons/ci";
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { message } from 'antd';

const RequestForm = () => {
  const { sid } = useParams();
  const navigate = useNavigate();
  const { userId } = useAuth();

  const [formData, setFormData] = useState({ studentName: '', topic: '', description: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDissertation = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/${userId}/dissertation`);
        if (response.status === 200 && response.data) {
          setFormData({
            // studentName: response.data.studentName || '',
            topic: response.data[0].topic || '',
            description: response.data[0].description || ''
          });
          setIsEditing(true); // Existing dissertation means editing mode
        }
      } catch (error) {
        console.error('Error fetching dissertation details:', error);
      } finally {
        setLoading(false); // Data fetching is complete
      }
    };

    fetchDissertation();
  }, [userId]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        userId,
        topic: formData.topic,
        description: formData.description
      };

      const url = isEditing
        ? `http://localhost:5000/${userId}/updateDissertation`
        : `http://localhost:5000/${userId}/addDissertation`;

      const response = await axios.post(url, payload);

      if (response.status === 200) {
        message.success(isEditing ? 'Dissertation updated successfully' : 'Dissertation added successfully');
        if (!isEditing) {
          navigate(`/${userId}/studentdashboard/requestguidepage`);
        }
      }
    } catch (err) {
      console.error('Error:', err);
      message.error('Failed to save dissertation details');
    }
  };

  if (loading) {
    return <div>Loading...</div>; // Add a loading spinner or similar UI feedback
  }

  return (
    <div className='common-pg-contents'>
      <div className='req-main-bg'>
        <div className='req-card'>
          <h1>Dissertation Details</h1>
          <form onSubmit={handleSubmit}>

            <label className='form-label'>Dissertation Topic:</label>
            <input
              type="text"
              name="topic"
              id="dissertationName"
              className='form-control'
              required
              value={formData.topic}
              onChange={handleChange}
              disabled={isEditing} // Disable topic field if editing
            />

            <label className='form-label'>Dissertation Idea:</label>
            <textarea
              name="description"
              id="dissertationDesc"
              className='form-control'
              required
              value={formData.description}
              onChange={handleChange}
            />

            <button type="submit" className='btn req-btnlocal'>
              {isEditing ? 'Update' : 'Submit'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RequestForm;
