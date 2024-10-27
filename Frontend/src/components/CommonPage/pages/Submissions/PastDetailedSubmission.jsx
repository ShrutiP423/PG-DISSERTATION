import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { FaDownload } from 'react-icons/fa';
import { useAuth } from "../../../../AuthContext";
import { ClipLoader } from "react-spinners";
import { IoIosArrowBack, IoIosDownload } from "react-icons/io";

const PastDetailedSubmission = () => {
  const [submission, setSubmission] = useState(null);
  const { userId, submissionId } = useParams();
  const [loading, setLoading] = useState(true)
  // const { userId } = useAuth()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const submissionResponse = await fetch(`http://localhost:5000/submissions/${submissionId}`);
        const submissionData = await submissionResponse.json();
        console.log(submissionData);
        setSubmission(submissionData);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
      setLoading(false)
    };

    fetchData();
  }, [submissionId]);


  const handleDownload = () => {
    alert('Downloading file...');
  };


  const handleBack = () => {
    window.history.back()
  }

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
      ) : (<>
        <div className="common-pg-detailed-submission-content">
          <div className="common-pg-detailed-submission-row">

            <div className="common-pg-past-submission-details">
              <h3>{submission[0].title}</h3>
              <p>Submission date: {new Date(submission[0].date).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                hour: 'numeric',
                minute: 'numeric'
              })}</p>
              <p><h4><strong>Abstract</strong></h4></p>
              <div className="common-pg-sub-details">{submission[0].summary}</div>
              <p><h4><strong>File</strong></h4></p>
              <div className="common-pg-sub-details common-pg-sub-details-file ">
                <p>
                  <a href={submission[0].filename} target="_blank" rel="noopener noreferrer">{submission[0].filename}</a>
                  <button onClick={() => window.open(submission[0].fileURL, '_blank')} id="common-pg-sub-open-btn">Open</button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </>)}

    </div>
  );
};

export default PastDetailedSubmission;
