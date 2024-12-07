import React, { useState } from 'react';
// import '../Template/TemplateForm.css';
import { CiEdit } from "react-icons/ci";
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { FontWeight } from '@cloudinary/url-gen/qualifiers';
import { message } from 'antd';
import './Form.css';

const DepartmentForm = () => {
  const { sid } = useParams();
  const navigate = useNavigate()
  console.log("id from params 1st console log  : ", sid);

  const [formData, setFormData] = useState({ adminId: '', title: '', filename: '', filetype: '',  author: '', domain: '' });
  const [submitMessage, setSubmitMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState('');
  const { userId } = useAuth()


console.log(userId)
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
    const guide = await axios.get(`http://localhost:5000/${userId}`);
    const colleges= guide.data[0]
    const {collegeId} = colleges

      const formData = {
        departmentName: e.target.departmentName.value,
      };
      
      console.log(formData);
      const response = await axios.post(`http://localhost:5000/${collegeId}/departments/addDepartment`, formData);
      if (response.status == 200) {
        message.success({content: 'Task added successfully', duration: 3});
        navigate(`/${userId}/templates/add`)
      }
    } catch (err) {
      console.error('Error: ', err);
    }
  };

  return (
    <div className='common-pg-contents'>
      <div className='req-depart-main-bg'>
        <div className='req-card'>
          <h1 >Template Details</h1>
          <div className='req-btn-cont'>
            <button className='btn req-edit-btn' onClick={() => handleEditClick(sid)}>Edit <CiEdit /></button>
          </div>
          <hr></hr>
          <form onSubmit={handleSubmit}>
            
            <label className='form-label'>Department Name : </label>
            <input type="text" name="departmentName" id="dissertationName" className='form-control' required value={formData.dissertationName} onChange={handleChange} />

            <button type="submit" className='btn req-btnlocal'>{isEditing ? 'Update' : 'Submit'}</button>
          </form>
          {submitMessage && (
            <div className="alert alert-success mt-3" role="alert">
              {submitMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DepartmentForm;
