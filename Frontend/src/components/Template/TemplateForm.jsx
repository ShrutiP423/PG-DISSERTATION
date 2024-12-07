import React, { useState, useEffect } from 'react';
import './TemplateForm.css';
import { CiEdit } from "react-icons/ci";
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { v4 } from "uuid";
import { message } from 'antd';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage"; // Assuming you're using Firebase storage
import { storage } from "../../firebase"; // Import your Firebase config
import { IoIosArrowBack } from 'react-icons/io';
import { getAuth, onAuthStateChanged } from "firebase/auth";

const TemplateForm = () => {
  const { sid } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ adminId: '', title: '', filename: '', filetype: '', author: '', domain: '' });
  const [submitMessage, setSubmitMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState('');
  const { userId } = useAuth();
  const [fileUrl, setFileUrl] = useState('');
  const [filename, setFilename] = useState('');
  const [filetype, setFiletype] = useState(''); // New state for dynamically setting filetype
  const [imageFile, setImageFile] = useState(null);
  const [image, setImage] = useState("");
  const MAX_FILE_SIZE = 1 * 1024 * 1024;
  const auth = getAuth();
  const user = auth.currentUser;

  if (!user) {
    alert('You must be logged in to upload files.');
    return;
  }


  // Monitor fileUrl and image updates
  useEffect(() => {
    setFormData((prevFormData) => ({
      ...prevFormData,
      filename: fileUrl,
      image: image,
      filetype: filetype, // Update the form with the extracted filetype
    }));
  }, [fileUrl, image, filetype]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle file upload, extract the file extension, and set the URL after uploading
  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    setFileUrl('');
    if (file) {
      const fileExtension = file.name.split('.').pop(); // Extract file extension dynamically
      setFiletype(fileExtension); // Set the extracted filetype dynamically

      const fileRef = ref(storage, `templates/${v4() + '_' + file.name}`);
      await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(fileRef);
      setFileUrl(downloadURL);
      const filename = file.name;
      setFilename(filename);
      console.log('Filename:', filename);
      console.log('File URL:', downloadURL);
      console.log('Filetype:', fileExtension); // Log extracted filetype
    }
  };

  function previewFiles(file) {
    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result);
      console.log(reader.result); // Log the result
    };
    reader.onerror = () => {
      console.error('Error reading file');
    };
    reader.readAsDataURL(file);
  }

  // Handle image upload and set the image URL after uploading
  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > MAX_FILE_SIZE) {
        message.error({content: 'File size exceeds the 1MB limit. Please select a smaller file.', duration:3});
        return; // Exit the function to prevent further processing
      }

      console.log('Image file:', file);
      setImageFile(file);
      previewFiles(file);
      console.log(image)
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = {
        title: e.target.title.value,
        fileUrl: fileUrl,
        filename: filename,
        filetype: filetype, // Sending dynamically extracted filetype
        image: image,
        author: e.target.author.value,
        domain: e.target.domain.value,
      };

      console.log('Form Data:', formData);

      const response = await axios.post(`http://localhost:5000/${userId}/templates/add`, formData);
      if (response.status === 200) {
        message.success({content: 'Template added successfully', duration: 3});
        navigate(-1);
      }
    } catch (err) {
      console.error('Error submitting form:', err);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className='common-pg-contents'>        <div className="back-arrow-div" >
      <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span></div>

      <div className='req-main-bg'>
        <div className='req-card'>
          <h1>Template Details</h1>
          <hr />
          <form onSubmit={handleSubmit}>
            <div className="row">
              <label className='form-label'>Title : </label>
              <input type="text" name="title" id="studentName" className='common-pg-submit-form-input' required value={formData.title} onChange={handleChange} />
            </div>
            <div className="row">
              <label className='form-label'>Department : </label>
              <input type="text" name="domain" id="dissertationName" className='common-pg-submit-form-input' required value={formData.domain} onChange={handleChange} />
            </div>
            <div className="row">
              <label className='form-label'>Cover Image: </label>
              <input type="file" accept="image/*" onChange={handleImageChange} />
              <div>
                {image && <img src={image} alt="Preview" style={{ width: '200px', marginTop: '10px' }} />}
              </div>
            </div>
            <div className="row">
              <label className='form-label'>FileName : </label>
              <input
                type="file"
                name="files"
                className='common-pg-submit-form-input'
                onChange={handleFileChange}
                required
              /></div>
            <div className="row">
              <label className='form-label'>Author : </label>
              <input type="text" name="author" id="dissertationName" className='common-pg-submit-form-input' required value={formData.author} onChange={handleChange} />
            </div>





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
