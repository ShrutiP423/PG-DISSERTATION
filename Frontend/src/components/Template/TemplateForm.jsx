import React, { useState } from 'react';
import './TemplateForm.css';
import { CiEdit } from "react-icons/ci";
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { FontWeight } from '@cloudinary/url-gen/qualifiers';
import { message } from 'antd'

const TemplateForm = () => {
  const { sid } = useParams();
  const navigate = useNavigate()
  console.log("id from params 1st console log  : ", sid);

  const [formData, setFormData] = useState({ adminId: '', title: '', filename: '', filetype: '',  author: '', domain: '' });
  const [submitMessage, setSubmitMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState('');
  const { userId } = useAuth()
  const [fileUrl, setFileUrl] = useState('');
  const [filename, setFilename] = useState('')
//   const {adminId}=reqParams();

console.log(userId)
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    setFileUrl('');
    if (file) {
      const imageRef = ref(storage, `files/${file.name + '_' + v4()}`);
      await uploadBytes(imageRef, file);
      const downloadURL = await getDownloadURL(imageRef);
      setFileUrl(downloadURL);
      const filename = file.name
      setFilename(filename)
      console.log(filename)
      console.log('fileURL', fileUrl);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {

      const formData = {
        title: e.target.title.value,
      filename: fileUrl,
        filetype: e.target.filetype.value,
        author: e.target.author.value,
        domain : e.target.domain.value,
      };
      
      console.log(formData);
      const response = await axios.post(`http://localhost:5000/${userId}/templates/add`, formData);
      if (response.status == 200) {
        message.success('Task added successfully');
        navigate(`/${userId}/templates/add`)
      }
    } catch (err) {
      console.error('Error: ', err);
    }
  };

  return (
    <div className='common-pg-contents'>
      <div className='req-main-bg'>
        <div className='req-card'>
          <h1 >Template Details</h1>
          <div className='req-btn-cont'>
            <button className='btn req-edit-btn' onClick={() => handleEditClick(sid)}>Edit <CiEdit /></button>
          </div>
          <hr></hr>
          <form onSubmit={handleSubmit}>
            <label className='form-label'>Title : </label>
            <input type="text" name="title" id="studentName" className='form-control' required value={formData.studentName} onChange={handleChange} />

            <label className='form-label'>Department : </label>
            <input type="text" name="domain" id="dissertationName" className='form-control' required value={formData.dissertationName} onChange={handleChange} />

            <label className='form-label'>FileName : </label>
            <input
              type="file"
              name="files"
              className='form-control'
              onChange={handleFileChange}
              required
            />
            <label className='form-label'>FileType : </label>
            <input type="text" name="filetype" id="dissertationName" className='form-control' required value={formData.dissertationName} onChange={handleChange} />

            <label className='form-label'>Author : </label>
            <input type="text" name="author" id="dissertationName" className='form-control' required value={formData.dissertationName} onChange={handleChange} />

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

export default TemplateForm;
