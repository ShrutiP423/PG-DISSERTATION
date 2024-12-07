import React, { useState, useEffect } from 'react';
import './researchWorkForm.css';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../../../../firebase";
import { v4 as uuidv4 } from "uuid";
import { message } from 'antd';
import axios from 'axios';
import { ClipLoader } from 'react-spinners';
import { IoIosArrowBack } from 'react-icons/io';

function UpdateForm() {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const [fileUrl, setFileUrl] = useState('');
  const [filename, setFilename] = useState('');
  const [loading, setLoading] = useState(true); // Loading when data is fetched
  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
    file: null,
    fileUrl: '',
  });

  // const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchSubmission = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`http://localhost:5000/submissions/${submissionId}`);

        if (response.status === 200) {
          const submission = response.data[0];
          setFormData({
            title: submission.title,
            abstract: submission.summary,
            fileUrl: submission.fileUrl,
            file: null,  // Reset file field
          });
          setFilename(submission.fileName || ''); // Display the previously uploaded file name
        }
      } catch (error) {
        console.error('Error fetching submission:', error);
        message.error({content: 'Error fetching submission data', duration: 3});
      } finally {
        setLoading(false);
      }
    };

    fetchSubmission();
  }, [submissionId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setFilename(file.name); // Update filename in state
      const fileRef = ref(storage, `files/${file.name + '_' + uuidv4()}`);
      await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(fileRef);
      setFileUrl(downloadURL);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const currentDate = new Date().toISOString();
    const updatedData = {
      title: formData.title,
      summary: formData.abstract,
      fileUrl: fileUrl,
      filename: filename,
      dateofsubmission: currentDate
    };

    setLoading(true);
    try {
      const response = await axios.post(`http://localhost:5000/${submissionId}/update`, updatedData, {
        headers: { 'Content-Type': 'application/json' }
      });
      if (response.status === 200) {
        setFormData({
          title: '',
          abstract: '',
          file: null,
          fileUrl: '',
        });
        message.success({ content: 'Updated successfully!', duration: 3 });
        navigate(`/${userId}/studentdashboard/studentguide/submissions/${submissionId}`);
      }
    } catch (error) {
      console.error('Error updating submission:', error);
      message.error({ content: 'Failed to update submission', duration: 3 });
    } finally {
      setLoading(false);
    }
  };
  
  const handleBack = () => {
    window.history.back();
  };

  return (
    <div className="common-pg-contents">
      <div className="back-arrow-div">
        <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span>
      </div>

      {loading ? (
        <div className="loader-container">
          <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} className='loader' />
          <p>Loading...</p>
        </div>
      ) : (
        <>
          <div className="common-pg-forms">
            <form encType='multipart/form-data' onSubmit={handleSubmit} className='common-pg-add-work-form'>
              <h4>Research Work Submission</h4>
              <div className="row">
                <label>Task Name/Title<sup className={`common-pg-necessary-sup ${formData.title ? '' : 'red'}`}>*</sup></label>
                <input
                  type="text"
                  name="title"
                  className='common-pg-submit-form-input'
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="row">
                <label>Abstract<sup className={`common-pg-necessary-sup ${formData.abstract ? '' : 'red'}`}>*</sup></label>
                <textarea
                  name="abstract"
                  className='common-pg-submit-form-input'
                  value={formData.abstract}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="row">
                <label>Attach Research Paper<sup className='common-pg-necessary-sup'>*</sup></label>
                <input
                  type="file"
                  name="files"
                  className='common-pg-submit-form-input'
                  onChange={handleFileChange}
                  required={!formData.fileUrl}
                />
              </div>

              {/* Display the file name */}
              {filename && (
                <div className="row">
                  <label>Selected File:</label>
                  <input
                    type="text"
                    className="common-pg-submit-form-input"
                    value={filename}
                    readOnly
                  />
                </div>
              )}

              <div>
                <button
                  type="submit"
                  className='common-pg-submit'
                  disabled={loading}
                  style={{ background: 'black', cursor: loading ? 'not-allowed' : 'pointer' }}
                >
                  {loading ? 'Updating...' : 'Update'}
                </button>
              </div>
            </form>
          </div>  </>)}
    </div>
  );
}

export default UpdateForm;
