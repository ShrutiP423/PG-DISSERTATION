import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../../AuthContext';
import "./AllotTask.css"

function AllotTask() {
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);
  const { studentId } = useParams();
  const {userId} = useAuth()
  try {
    var taskId = 'T' + Math.floor(Math.random() * 90);
  } catch (error) {

  }
  const [formData, setFormData] = useState({
    userId: '',
    taskName: '',
    taskDescription: '',
    startDate: '',
    endDate: '',
    priority: '',
    maxCredits: ''
  });


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  const today = new Date();
  const location = useLocation();
  const receivedData = location.state;
  const [sendSuccess, setSendSuccess] = useState(false);
  const [sendError, setSendError] = useState(false);
  const onSubmitForm = async (e) => {
    e.preventDefault();
    try {

      const formData = {
        taskId: taskId,
        userId: studentId,
        taskName: e.target.taskName.value,
        description: e.target.taskDescription.value,
        startDate: e.target.startDate.value,
        endDate: e.target.endDate.value,
        status: 'Pending',
        priority: e.target.priority.value,
        maxCredits: e.target.maxCredits.value
      };
      console.log(formData);
      const response = await axios.post(`http://localhost:5000/allottask/${studentId}`, formData);
      if (response.status == 200) {
        console.log('Task added successfully');
      }
    } catch (err) {
      console.error('Error: ', err);
    }

    /*const notification = {
      senderId: useremail,
      receiverId: email,
      createdAT: today,
      type: 'Task Alloted',
      link: `http://localhost:5173/${studentid}/studentguide/submit-for`
    }
    const response = axios.post('http://localhost:8080/api/auth/notification', notification);
    if ((await response).status === 200) {
      console.log('Notification send');
      setSendSuccess(true);
      setSendError(false);
    }
    else {
      setSendError(true);
      setSendSuccess(false);
    }
    console.log(notification);
    */
    /*
     console.log(`${studentid}`);
     fetch(`http://localhost:8080/allottask/${studentid}`, {
       method: 'POST',
       headers: {
         'Content-Type': 'application/json'
       },
       body: JSON.stringify(formData)
     })
       .then(response => {
         if (response.ok) {
           console.log('Task added successfully!');
           setFormData({
             taskName: '',
             taskDescription: '',
             startDate: '',
             endDate: '',
             priority: '',
             maxCredits: ''
           });
           setShowSuccessAlert(true);
           setShowErrorAlert(false);
         } else {
           console.error('Failed to add task');
           setShowSuccessAlert(false);
           setShowErrorAlert(true);
         }
       })
       .catch(error => {
         console.error('Error adding task:', error);
         setShowSuccessAlert(false);
         setShowErrorAlert(true);
       });*/
  };
  const onFinishFailed = (errorInfo) => {
    console.log('Failed:', errorInfo);
  };

  return (
    <div className="common-pg-contents">
    <div className="allot_task">
      <h2>Task Allotment Form</h2>
      <div className="allot_task_main">
        <form onSubmit={onSubmitForm} className='allot_task_form container-fluid'>
          {sendError && (
            <div className="alert alert-danger" role="alert">
              Failed to send notification.
            </div>
          )}
          {showSuccessAlert && sendSuccess && (
            <div className="alert alert-success" role="alert">
              Task added and notification sent successfully!
            </div>
          )}
          {showErrorAlert && (
            <div className="alert alert-danger" role="alert">
              Failed to add task.
            </div>
          )}
          <div className="row">
            <div className="col-12">
              <label>
                Task Name<sup className='common-pg-necessary-sup'>*</sup>
              </label>
              <input
                type="text"
                name="taskName"
                className='form-control'
                value={formData.taskName}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className="row">
            <div className="col-12">
              <label>
                Task Description<sup className='common-pg-necessary-sup'>*</sup>
              </label>
              <textarea
                name="description"
                className='form-control'
                value={formData.taskDescription}
                onChange={handleChange}
                required
              />
            </div>
          </div>


          <div className="row">
            <div className="col-6">
              <label>
                Start Date<sup className='common-pg-necessary-sup'>*</sup>
              </label>
              <input
                type="datetime-local"
                name="startDate"
                className='form-control'
                value={formData.startDate}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-6">
              <label>
                End Date<sup className='common-pg-necessary-sup'>*</sup>
              </label>
              <input
                type="datetime-local"
                name="endDate"
                className='form-control'
                value={formData.endDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className="row">
            <div className="col-6">
              <label>
                Priority<sup className='common-pg-necessary-sup'>*</sup>
              </label>
              <input
                type="text"
                name="priority"
                className='form-control'
                value={formData.priority}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-6">
              <label>
                Maximum Credits<sup className='common-pg-necessary-sup'>*</sup>
              </label>
              <input
                type="number"
                name="maxCredits"
                className='form-control'
                value={formData.maxCredits}
                onChange={handleChange}
                step="1"
                required
              />
            </div>
          </div>
          <div className="allot_task_button">
            <Link to={`/${userId}/mentorprofile/ongoing/allottask/${studentId}`}><button type="reset" className='back'>Back</button></Link>
            <button type="submit" className='submit'>Submit</button>
          </div>
        </form>
      </div>
    </div></div>
  );
}

export default AllotTask;
