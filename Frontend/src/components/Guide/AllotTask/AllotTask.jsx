import axios from 'axios';
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../AuthContext';
import { message } from 'antd';
import "./AllotTask.css";
import io from 'socket.io-client';

// Connect to Socket.IO on the backend (port 3000)
let socket

function AllotTask() {
  const { studentId } = useParams();
  const { userId } = useAuth();
  const navigate = useNavigate()
      const ENDPOINT = 'http://localhost:5000'
 
  const [formData, setFormData] = useState({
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

  const onSubmitForm = async (e) => {
    e.preventDefault();
    try {
      const taskData = {
        guideId:userId,
        taskName: e.target.taskName.value,
        description: e.target.taskDescription.value,
        startDate: e.target.startDate.value,
        endDate: e.target.endDate.value,
        status: 'Pending',
        priority: e.target.priority.value,
        maxCredits: e.target.maxCredits.value
      };

      const response = await axios.post(`http://localhost:5000/allottask/${studentId}`, taskData);
      if (response.status === 200) {
        const type = 'task'
        const msg = 'New task added by guide.'
        const link = `/${studentId}/studentdashboard/submit-for`
        const receiver= studentId
        socket.emit("notify", {
          userId,
          data: { msg, type, link,receiver },
        }); 
        message.success({content: 'Added Successfully!', duration: 3})
        navigate(`/${userId}/mentorprofile/ongoing/allottask/${studentId}`)
        setFormData({
          taskName: '',
          taskDescription: '',
          startDate: '',
          endDate: '',
          priority: '',
          maxCredits: ''
        });
      }
    } catch (err) {
      message.error({content: 'Error occurred! Retry', duration: 3})
      console.error('Error: ', err);
    }
  };


  useEffect(() => {
    socket = io(ENDPOINT);

    return () => {
      socket.disconnect();
    };
  }, [userId]);

  return (
    <div className="common-pg-contents">
      <div className="allot_task">
        <h2>Task Allotment Form</h2>
        <div className="allot_task_main">
          <form onSubmit={onSubmitForm} className='allot_task_form container-fluid'>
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
                  name="taskDescription"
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
              <Link to={`/${userId}/mentorprofile/ongoing/allottask/${studentId}`}>
                <button type="reset" className='back'>Back</button>
              </Link>
              <button type="submit" className='submit'>Submit</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default AllotTask;
