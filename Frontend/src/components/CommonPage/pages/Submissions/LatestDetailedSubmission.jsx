import React, { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { FaDownload } from 'react-icons/fa';
import axios from "axios";
import { useAuth } from "../../../../AuthContext";
import { message } from "antd";
import { IoIosArrowBack } from "react-icons/io";
import { ClipLoader } from "react-spinners";
import io from 'socket.io-client';

// Connect to Socket.IO on the backend (port 3000)
let socket

const DetailedSubmission = () => {
  const { useremail } = useAuth();
  const [submission, setSubmission] = useState(null);
  const [task, setTask] = useState(null);
  const { userId, submissionId, taskId } = useParams();
  // const { userId } = useAuth()
  const [formData, setFormData] = useState({
    approvalStage: '',
    credits: ''
  });
  const [feedback, setFeedback] = useState('');
  const [approvalStatus, setApprovalStatus] = useState('');
  const [credits, setCredits] = useState('');
  const [loading, setLoading] = useState(true)
  const [notification, setNotification] = useState(null);
  const ENDPOINT = 'http://localhost:5000'

  useEffect(() => {
    const fetchSubmission = async () => {
      try {
        const response = await fetch(`http://localhost:5000/submissions/${submissionId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch submission');
        }
        const data = await response.json();
        console.log(data);
        setSubmission(data);
      } catch (error) {
        console.error('Error fetching submission:', error);
      }
      setLoading(false)
    };

    fetchSubmission();
  }, [submissionId]);



  useEffect(() => {
    const fetchTask = async () => {
      try {
        const response = await fetch(`http://localhost:5000/task/taskId/${taskId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch task');
        }
        const data = await response.json();
        console.log(data);
        setTask(data);
      } catch (error) {
        console.error('Error fetching task:', error);
      }
    };

    fetchTask();
  }, [taskId]);



  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };



  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();

    const today = new Date();
    try {
      await fetch(`http://localhost:5000/${submissionId}/feedback`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ feedback })
      });
      const disRes = await axios.get(`http://localhost:5000/${userId}/dissertation`)
      if (disRes.status === 200) {
        const { guideId } = disRes.data[0]
        const type = 'feedback'
        const msg = `New feedback received for ${submission[0].title}.`
        const link = `/${userId}/studentdashboard/studentguide/submissions`
        const receiver = userId
        socket.emit("notify", {
          userId: guideId,
          data: { msg, type, link, receiver },
        });
      }
      message.success({
        content: 'Feedback submitted successfully',
        duration: 3
      });

    } catch (error) {
      message.error({
        content: 'Error submitting feedback',
        duration: 3
      });
    }
  };

  const today = new Date();
  const handleApprovalSubmit = async (e) => {
    e.preventDefault();
  
    const formData = new FormData(e.target);
    const credits = formData.get('credits');
    const creditsValue = approvalStatus === 'Approved' ? credits : 0;
  
    try {
      // Update approval status and credits
      const response = await fetch(`http://localhost:5000/${submissionId}/credits`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: approvalStatus,
          credits: creditsValue
        })
      });
  
      if (response.ok) {
        // Additional update for "Final Submission" when approvalStatus is "Approved"
        if (submission[0]?.title === "Final Submission" && approvalStatus === "Approved") {
          const finalResponse = await fetch(`http://localhost:5000/submissions/${submissionId}/finalize`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              status: "Final Approved" // Adjust as per your backend logic
            })
          });
  
          if (!finalResponse.ok) {
            throw new Error('Failed to update final submission status');
          }
        }
  
        // Notify the guide
        const disRes = await axios.get(`http://localhost:5000/${userId}/dissertation`);
        if (disRes.status === 200) {
          const { guideId } = disRes.data[0];
          const type = 'feedback';
          const msg = `Credits received for ${submission[0].title}.`;
          const link = `/${userId}/studentdashboard/studentguide/submissions`;
          const receiver = userId;
  
          socket.emit("notify", {
            userId: guideId,
            data: { msg, type, link, receiver },
          });
        }
  
        // Success message
        message.success({
          content: 'Submitted successfully',
          duration: 3
        });
        setCredits('');
        setApprovalStatus('');
      } else {
        message.error({
          content: 'Failed to send approval status',
          duration: 3
        });
      }
    } catch (error) {
      console.error('Error during approval submission:', error);
      message.error({
        content: 'Error adding approval',
        duration: 3
      });
    }
  };
  

  useEffect(() => {
    socket = io(ENDPOINT);
    return () => {
      socket.disconnect();
    };
  }, [userId]);

  // const handleDownload = () => {
  //   alert('Downloading file...');
  // };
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
      ) : (
        <>
          <div className="common-pg-detailed-submission-content">

            <div className="common-pg-detailed-submission-row">
              <div className="common-pg-submission-details">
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
                <div className="common-pg-sub-details">
                  <p>
                    <a href={submission.filename} target="_blank" rel="noopener noreferrer">{submission[0].filename}</a>
                    <button onClick={() => window.open(submission[0].fileURL, '_blank')} id="common-pg-sub-open-btn">Open</button>
                  </p>
                </div>

              </div>
              <hr />
              <h6>Feedback and Approval Forms</h6>
              <hr />
              <div className="common-pg-latest-sub-form">

                <div className="common-pg-guide-approval-form" id="common-pg-feedback-form">
                  <form onSubmit={handleFeedbackSubmit} className=''>
                    <h5>Feedback</h5>
                    <div className="form-group">
                      <label htmlFor="feedback"> </label>
                      <textarea id='common-pg-feedback' name='feedback'
                        placeholder="Enter here"
                        value={feedback} onChange={(e) => setFeedback(e.target.value)}></textarea>
                    </div>
                    <button type="submit" className="common-pg-approval-submit">Send</button>
                  </form>
                </div>
                <div className="common-pg-guide-approval-form">
                  <form onSubmit={handleApprovalSubmit} className=''>

                    <div className="form-group">
                      <label><h6>Approval Status</h6></label>
                      <div className="row">
                        <div className="col-12"><input
                          type="radio"
                          name="approvalStage"
                          value="Approved"
                          checked={approvalStatus === "Approved"}
                          onChange={() => setApprovalStatus("Approved")}
                          required
                        />
                          &nbsp; Approved</div>
                        <div className="col-12"> <input
                          type="radio"
                          name="approvalStage"
                          value="Rejected"
                          checked={approvalStatus === "Rejected"}
                          onChange={() => setApprovalStatus("Rejected")}
                          required
                        />
                          &nbsp;  Rejected</div>
                        <div className="col-12"><input
                          type="radio"
                          name="approvalStage"
                          value="Resubmission Requested"
                          checked={approvalStatus === "Resubmission Requested"}
                          onChange={() => setApprovalStatus("Resubmission Requested")}
                          required
                        />
                          &nbsp; Request Revisions
                        </div>




                      </div>
                    </div> <hr />
                    {approvalStatus === 'Approved' && (
                      <div>

                        <label htmlFor="credits">Credits (Out of {task[0].maxCredits})</label>
                        <input type='number' id='credits' name='credits'
                          value={credits}
                          onChange={(e) => setCredits(e.target.value)} step="0.1"></input>
                      </div>
                    )}
                    <button type="submit" className="common-pg-approval-submit">Submit</button>
                  </form>
                </div>
              </div></div>
          </div></>)}

    </div>
  );
};

export default DetailedSubmission;
