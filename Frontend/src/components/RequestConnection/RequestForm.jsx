import React, { useState } from 'react';
import './RequestForm.css';
import { CiEdit } from "react-icons/ci";
import axios from 'axios';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { FontWeight } from '@cloudinary/url-gen/qualifiers';

const RequestForm = () => {
    const { sid } = useParams();
    console.log("id from params 1st console log  : ", sid);

    const [formData, setFormData] = useState({  userId: '', studentName: '', topic: '', description: ''});
    const [submitMessage, setSubmitMessage] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState('');
    const {userId} = useAuth()


    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
    
          const formData = {
            userId: userId,
            studentName: e.target.studentName.value,
            topic: e.target.dissertationName.value,
            description: e.target.dissertationDesc.value
          };
          console.log(formData);
          const response = await axios.post(`http://localhost:5000/${userId}/addDissertation`, formData);
          if (response.status == 200) {
            console.log('Task added successfully');
          }
        } catch (err) {
          console.error('Error: ', err);
        }
      };
    
    return (
        <div className='req-main-bg'>
            <div className='req-card'>
                <h1 >Dissertation Details</h1>
                <div className='req-btn-cont'>
                    <button className='btn req-edit-btn' onClick={() => handleEditClick(sid)}>Edit <CiEdit /></button>
                </div>
                <hr></hr>
                <form onSubmit={handleSubmit}>
                    <label className='form-label'>Name : </label>
                    <input type="text" name="studentName" id="studentName" className='form-control' required value={formData.studentName} onChange={handleChange} />

                    <label className='form-label'>Dissertation Topic : </label>
                    <input type="text" name="topic" id="dissertationName" className='form-control' required value={formData.dissertationName} onChange={handleChange} />

                    <label className='form-label'>Dissertation Idea : </label>
                    <textarea name="description" id="dissertationDesc" className='form-control' required value={formData.dissertationDesc} onChange={handleChange} />

                    <button type="submit" className='btn req-btnlocal'>{isEditing ? 'Update' : 'Submit'}</button>
                </form>
                {submitMessage && (
                    <div className="alert alert-success mt-3" role="alert">
                        {submitMessage}
                    </div>
                )}
            </div>
        </div>
    );
};

export default RequestForm;
