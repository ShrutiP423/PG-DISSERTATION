import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import "./AllotTask.css"
import { useAuth } from '../../../AuthContext';

function UpdateAllotedTask() {
  const [formData, setFormData] = useState({
    taskName: '',
    description: '',
    startDate: '',
    endDate: '',
    priority: '',
    maxCredits: ''
  });

  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  const { studentId, taskId } = useParams();
  const { userId } = useAuth()

  useEffect(() => {
    // Fetch data from backend
    const fetchTaskData = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/task/taskId/${taskId}`);
        // Check if the response contains data
        if (response.data) {
          const fetchedData = response.data;
          console.log(fetchedData[0])
          // Format the dates
          const formattedStartDate = formatDate(fetchedData[0].startDate);
          const formattedEndDate = formatDate(fetchedData[0].endDate);

          setFormData({
            taskName: fetchedData[0].taskName,
            description: fetchedData[0].description,
            startDate: formattedStartDate,
            endDate: formattedEndDate,
            priority: fetchedData[0].priority,
            maxCredits: fetchedData[0].maxCredits,
          });
          console.log(formData)
        } else {
          console.error("No data found for the task.");
        }
      } catch (error) {
        console.error("Error fetching task data:", error);
      }
    };
    fetchTaskData();
  }, [taskId]);

  const formatDate = (isoString) => {
    const date = new Date(isoString);

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');

    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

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

      console.log("with status", formData)
      const res = await axios.put(`http://localhost:5000/allottask/${studentId}/update/${taskId}`, formData);
      if (res.status === 200) {
        setShowSuccessAlert(true);
        setShowErrorAlert(false);
        console.log('Task updated successfully');
      }
    } catch (error) {
      console.error("Error in updating task", error);
      setShowSuccessAlert(false);
      setShowErrorAlert(true);
    }
  };

  return (
    <div className="common-pg-contents">
      <div className="allot_task">
        <h2>Task Updating Form</h2>
        <div className="allot_task_main">
          <form onSubmit={onSubmitForm} className='allot_task_form container-fluid'>
            {showSuccessAlert && (
              <div className="alert alert-success" role="alert">
                Updated successfully!
              </div>
            )}
            {showErrorAlert && (
              <div className="alert alert-danger" role="alert">
                Update Unsuccessful!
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
                  value={formData.description}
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
                  type="text"
                  name="maxCredits"
                  className='form-control'
                  value={formData.maxCredits}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="allot_task_button">
              <Link to={`/${userId}/mentorprofile/ongoing/allottask/${studentId}`}>
                <button width="200px" type="reset" className='back'>Back</button>
              </Link>
              <button type="submit" className='submit'>Update</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default UpdateAllotedTask;
