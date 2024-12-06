import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../../../../firebase";
import { v4 } from "uuid";
import './researchWorkForm.css';
import axios from 'axios';
import { message } from 'antd';
import io from 'socket.io-client';

// Connect to Socket.IO on the backend (port 3000)
let socket

function ResearchWorkForm() {
  const { userId, taskId } = useParams();
  const [fileUrl, setFileUrl] = useState('');
  const [filename, setFilename] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    abstract: '',
    file: null
  });
  const [file, setFile] = useState(null);
  const [plagiarismResult, setPlagiarismResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [plagiarismChecked, setPlagiarismChecked] = useState(false);
  const navigate = useNavigate();
  const ENDPOINT = 'http://localhost:5000'


  useEffect(() => {
    socket = io(ENDPOINT);

    return () => {
      socket.disconnect();
    };
  }, [userId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    setFile(file);
    setFileUrl('');
    if (file) {
      const imageRef = ref(storage, `files/${file.name + '_' + v4()}`);
      await uploadBytes(imageRef, file);
      const downloadURL = await getDownloadURL(imageRef);
      setFileUrl(downloadURL);
      const filename = file.name;
      setFilename(filename);
      setPlagiarismChecked(false);
      setPlagiarismResult(null);
    }
  };

  const checkPlagiarism = async () => {
    if (!file) {
      message.error('Please upload a file before checking for plagiarism.');
      return;
    }

    setLoading(true);
    setPlagiarismResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:5000/checkPlagiarism/check', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setPlagiarismResult(response.data.plagiarismResults);
      setPlagiarismChecked(true);
    } catch (error) {
      console.error('Error checking plagiarism', error);
      message.error('An error occurred while checking plagiarism.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!plagiarismChecked) {
      message.error('Please check for plagiarism before submitting.');
      return;
    }

    const highestPercentage = Math.max(...plagiarismResult.map(result => result.percentage));

    if (highestPercentage > 50) {
      message.error('Plagiarism found! Submission blocked.');
      return;
    }

    const formDataToSend = {
      title: formData.title,
      description: formData.abstract,
      fileURL: fileUrl ? fileUrl : 'https://firebasestorage.googleapis.com/v0/b/pg-dissertation.appspot.com/o/files%2FProject_report-2.pdf_99b5e001-3474-4900-93fe-3e681307671f?alt=media&token=81b9fd38-a7bf-48aa-ada0-c02cb6aa21f5',
      filename: filename
    };

    try {
      const response = await fetch(`http://localhost:5000/${userId}/${taskId}/addSubmission`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formDataToSend)
      });

      if (response.ok) {
        // message.success('Work submitted!');
        const disRes = await axios.get(`http://localhost:5000/${userId}/dissertation`)
        const studRes = await axios.get(`http://localhost:5000/${userId}`)
        if (disRes.status === 200 && studRes.status === 200) {
          const { guideId } = disRes.data[0]
          const { name } = studRes.data[0]
          const type = 'submission'
          const msg = `New submission added by ${name}.`
          const link = `/${userId}/studentdashboard/studentguide/submissions`
          const receiver = guideId
          socket.emit("notify", {
            userId,
            data: { msg, type, link, receiver },
          });
        }
        navigate(`/${userId}/studentdashboard/submit-for`);
        setFormData({
          title: '',
          abstract: ''
        });
      } else {
        message.error({
          content: 'Failed to add work',
          duration: 3
        });
      }
    } catch (error) {
      message.error({
        content: 'Error adding work',
        duration: 3
      });
    }
  };

  // Calculate the highest percentage if plagiarism results are available
  const highestPercentage = plagiarismResult
    ? Math.max(...plagiarismResult.map(result => result.percentage))
    : 0;

  // Custom click handler to show message when the button is disabled
  const handleDisabledSubmitClick = () => {
    if (highestPercentage > 50) {
      message.error('Plagiarism found! You cannot submit this work.');
    }
  };

  return (
    <div className="common-pg-contents">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to={`/${userId}/studentguide`}>Dissertation</Link></li>
          <li className="breadcrumb-item"><Link to={`/${userId}/studentdashboard/submit-for`}>Task Submission</Link></li>
          <li className="breadcrumb-item active" aria-current="page">Research Work Submission</li>
        </ol>
      </nav>
      <div className="common-pg-forms">
        <form encType='multipart/form-data' onSubmit={handleSubmit} className='common-pg-add-work-form'>
          <h4>Research Work Submission</h4>
          <div className="row">
            <label>
              Task Name/Title<sup className={`common-pg-necessary-sup ${formData.title ? '' : 'red'}`}>*</sup>
            </label>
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
            <label>
              Abstract<sup className={`common-pg-necessary-sup ${formData.abstract ? '' : 'red'}`}>*</sup>
            </label>
            <textarea
              name="abstract"
              className='common-pg-submit-form-input'
              value={formData.abstract}
              onChange={handleChange}
              required
            />
          </div>
          <div className="row">
            <label>
              Attach Research Paper<sup className='common-pg-necessary-sup'>*</sup>
            </label>
            <input
              type="file"
              name="files"
              className='common-pg-submit-form-input'
              onChange={handleFileChange}
              required
            />
          </div>

          {/* Plagiarism Checker Button */}
          <button type="button" onClick={checkPlagiarism} className='common-pg-submit'>
            {loading ? 'Checking Plagiarism...' : 'Check Plagiarism'}
          </button>

          {/* Display Plagiarism Results */}
          {plagiarismChecked && plagiarismResult && (
            <div className="plagiarism-results">
              <h5>Highest Plagiarism Found: {highestPercentage}%</h5>
            </div>
          )}

          {/* Conditionally render submit button */}
          <div onClick={highestPercentage > 50 ? handleDisabledSubmitClick : null}>
            <div>
              <button
                type="submit"
                className='common-pg-submit'
                disabled={highestPercentage > 50}
                style={{ background: 'black', cursor: (highestPercentage > 50) ? 'not-allowed' : 'pointer' }}
              >
                Submit
              </button>
            </div>

            {/* Show message if submit button is disabled */}
            {!plagiarismChecked && (
              <p className="submit-warning">Please check for plagiarism before submitting.</p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default ResearchWorkForm;
