import React, { useState, useEffect } from 'react';
import './submission.css';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../../../AuthContext';
import { IoIosArrowBack, IoMdCheckbox, IoMdCheckmarkCircle, IoMdCloseCircle, IoMdHourglass, IoMdRepeat } from "react-icons/io";
import axios from 'axios';
import { FaBan, FaEdit } from 'react-icons/fa';
import { ClipLoader } from 'react-spinners';

export default function Submissions() {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [activeTab, setActiveTab] = useState(null);
  const { userId } = useParams();
  const { userRole } = useAuth();
  const [loading, setLoading] = useState(true); // Loading when data is fetched
  const [taskLoading, setTaskLoading] = useState(false); // Separate state for task switching

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true); // Show loader while fetching tasks
      try {
        const taskResponse = await axios.get(`http://localhost:5000/${userId}/tasks`);
        const taskData = taskResponse.data;

        setTasks(taskData);
        setActiveTab(taskData.length > 0 ? taskData[0] : null);

        if (taskData.length > 0) {
          const firstTask = taskData[0];
          await loadSubmissionsForTask(firstTask); // Load submissions for the first task
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false); // Hide loader once the data is fetched
      }
    };

    fetchData();
  }, [userId]);

  // Function to load submissions for a selected task
  const loadSubmissionsForTask = async (task) => {
    setTaskLoading(true); // Show task loader when switching tasks
    try {
      const response = await axios.get(`http://localhost:5000/${task.taskId}/taskSubmissions`);
      const data = response.data;

      const sortedSubmissions = data.sort((a, b) => new Date(b.date) - new Date(a.date));
      setSelectedTask({ ...task, submissions: sortedSubmissions });
    } catch (error) {
      console.error('Error fetching submissions for task:', error);
    } finally {
      setTaskLoading(false); // Hide task loader once submissions are fetched
    }
  };

  // Handle task tab click
  const handleTaskClick = (task) => {
    setActiveTab(task);
    loadSubmissionsForTask(task); // Load submissions for the clicked task
  };

  const canEdit = (submissionDate) => {
    const now = new Date();
    const submissionTime = new Date(submissionDate);
    const diffInHours = (now - submissionTime) / (1000 * 60 * 60);
    return diffInHours <= 1;
  };

  const handleBack = () => {
    window.history.back();
  };

  return (
    <div className='common-pg-contents'>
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
          <div className='common-pg-submissions-content'>
            <div className="common-pg-horizontal-tabs">
              {tasks.map((task) => (
                <div
                  key={task.taskId}
                  className={`common-pg-tab ${activeTab === task ? 'common-pg-active' : ''}`}
                  onClick={() => handleTaskClick(task)}
                >
                  {task.taskName}
                </div>
              ))}
            </div>

            <div className="common-pg-submissions">
              {taskLoading ? (
                <div className="loader-container">
                  <ClipLoader color='var(--secondary-color-1)' loading={taskLoading} size={30} className='loader' />
                  <p>Loading Submissions...</p>
                </div>
              ) : selectedTask ? (
                selectedTask.submissions && selectedTask.submissions.length > 0 ? (
                  <>
                    <h6>Latest Submission</h6>
                    <hr />
                    <table className='common-pg-submissions-table'>
                      <thead>
                        <tr>
                          <th>Submission</th>
                          <th>Date of Submission</th>
                          <th>Edit <br /><p style={{ fontSize: "13px" }}>(Editable only within 1 hour of submission)</p></th>
                          <th>Status</th>
                          <th>Feedback</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr key={selectedTask.submissions[0].submissionId}>
                          <td>
                            {selectedTask.submissions[0].title}
                            <sub className='common-pg-details-link'>
                              {userRole === 'Guide' ? (
                                <Link to={`${selectedTask.submissions[0].taskId}/${selectedTask.submissions[0].submissionId}/latest`}>Details</Link>
                              ) : (
                                <Link to={`${selectedTask.submissions[0].taskId}/${selectedTask.submissions[0].submissionId}/past`}>Details</Link>
                              )}
                            </sub>
                          </td>
                          <td>{new Date(selectedTask.submissions[0].date).toLocaleDateString('en-US', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                            hour: 'numeric',
                            minute: 'numeric'
                          })}</td>
                          <td>{canEdit(selectedTask.submissions[0].date) ? <Link to={`${selectedTask.submissions[0].taskId}/${selectedTask.submissions[0].submissionId}/update`}><FaEdit /></Link> : <FaBan />}</td>
                          <td>
                            {selectedTask.submissions[0].status === 'Approved' && <span><IoMdCheckmarkCircle style={{ color: 'green' }} /> Completed</span>}
                            {selectedTask.submissions[0].status === 'Pending' && <span><IoMdHourglass style={{ color: 'orange' }} /> Pending</span>}
                            {selectedTask.submissions[0].status === 'Rejected' && <span><IoMdCloseCircle style={{ color: 'red' }} /> Rejected</span>}
                            {selectedTask.submissions[0].status === 'Resubmission Requested' && <span><IoMdRepeat style={{ color: 'yellow' }} /> Resubmission Requested</span>}
                            {!['Approved', 'Pending', 'Rejected', 'Resubmission Requested'].includes(selectedTask.status) && '-'}
                          </td>
                          <td>{selectedTask.submissions[0].feedback ? selectedTask.submissions[0].feedback : '-'}</td>
                        </tr>
                      </tbody>
                    </table>
                    {selectedTask.submissions.length > 1 && (
                      <>
                        <h6>Past Submissions</h6>
                        <hr />
                        <table className='common-pg-submissions-table'>
                          <thead>
                            <tr>
                              <th>Submissions</th>
                              <th>Date of Submission</th>
                              <th>Feedback</th>
                            </tr>
                          </thead>
                          <tbody>
                            {selectedTask.submissions.slice(1).map((submission) => (
                              <tr key={submission.submissionId}>
                                <td>
                                  {submission.title}
                                  <sub className='common-pg-details-link'>
                                    <Link to={`${submission.taskId}/${submission.submissionId}/past`}>Details</Link>
                                  </sub>
                                </td>
                                <td>{new Date(submission.date).toLocaleDateString('en-US', {
                                  day: 'numeric',
                                  month: 'long',
                                  year: 'numeric',
                                  hour: 'numeric',
                                  minute: 'numeric'
                                })}</td>
                                <td>{submission.feedback ? submission.feedback : '-'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </>
                    )}
                  </>
                ) : (
                  <p>No submission yet.</p>
                )
              ) : (
                <p>No task allotted yet.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
