import React, { useState, useEffect } from 'react';
import './submission.css';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../../../AuthContext';
import { IoMdCheckbox, IoMdCheckmarkCircle, IoMdCloseCircle, IoMdHourglass, IoMdRepeat } from "react-icons/io";
import axios from 'axios';
import { FaBan, FaEdit } from 'react-icons/fa';

export default function Submissions() {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [activeTab, setActiveTab] = useState(null);
  const {userId} = useParams()
  const { userRole } = useAuth();
 


  useEffect(() => {
    const fetchData = async () => {
      try {
        const taskResponse = await axios.get(`http://localhost:5000/${userId}/tasks`);
        const taskData = taskResponse.data;
  
        setTasks(taskData);
        setActiveTab(taskData.length > 0 ? taskData[0] : null);
  
        const submissionsResponse = await axios.get(`http://localhost:5000/${userId}/submissions`);
        const submissionsData = submissionsResponse.data;
  
        if (taskData.length > 0) {
          const firstTask = taskData[0];
          setActiveTab(firstTask);
          const response = await axios.get(`http://localhost:5000/${firstTask.taskId}/taskSubmissions`);
          const data = response.data;
          const sortedSubmissions = data.sort((a, b) => new Date(b.date) - new Date(a.date));
          setSelectedTask({ ...firstTask, submissions: sortedSubmissions });
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
  
    fetchData();
  }, [userId]);

 const handleTaskClick = async (task) => {
  setSelectedTask(task);

  try {
    const response = await axios.get(`http://localhost:5000/${task.taskId}/taskSubmissions`);
    const data = response.data;

    const sortedSubmissions = data.sort((a, b) => new Date(b.date) - new Date(a.date));
    setSelectedTask({ ...task, submissions: sortedSubmissions });
    setActiveTab(task);
  } catch (error) {
    console.error('Error fetching submissions for task:', error);
  }
};


  const canEdit = (submissionDate) => {
    const now = new Date();
    const submissionTime = new Date(submissionDate);
    const diffInHours = (now - submissionTime) / (1000 * 60 * 60);
    return diffInHours <= 1;
  };


  if (!tasks) {
    return <div className="contents"><p>Loading...</p></div>;
  }

  return (
    <div className='common-pg-contents'>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to={`/${userId}/studentdashboard/studentguide`}>Dissertation</Link></li>
          <li className="breadcrumb-item active" aria-current="page">Submissions</li>
        </ol>
      </nav>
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
          {selectedTask ? (
            selectedTask.submissions && selectedTask.submissions.length > 0 ? (
              <>
                <h6>Latest Submission</h6>
                <hr />
                <table className='common-pg-submissions-table'>
                  <thead>
                    <tr>
                      <th>Submission</th>
                      <th>Date of Submission</th>
                      <th>Edit <br /><p style={{ fontSize: "13px" }}>(Editable only within 1 hour  of submission)</p></th>
                      <th>Status</th>
                      <th>Feedback</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr key={selectedTask.submissions[0].submissionId}>
                      <td>{selectedTask.submissions[0].title}
                        <sub className='common-pg-details-link'>
                          {userRole === 'Guide' ? (
                            <Link to={`${selectedTask.submissions[0].taskId}/${selectedTask.submissions[0].submissionId}/latest`}>Details</Link>

                          ) : (
                            <Link to={`${selectedTask.submissions[0].taskId}/${selectedTask.submissions[0].submissionId}/past`}>Details</Link>

                          )}
                        </sub>
                        {/* <sub className='common-pg-details-link'> <Link to={`${selectedTask.submissions[0].taskId}/${selectedTask.submissions[0].id}/latest`}>Details</Link> </sub>   */}
                      </td>
                      <td>{new Date(selectedTask.submissions[0].date).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: 'numeric'
                      })}</td>
                      <td>{canEdit(selectedTask.submissions[0].date) ? <Link to={`${selectedTask.submissions[0].taskId}/${selectedTask.submissions[0].id}/update`}><FaEdit /></Link> : <FaBan/>}</td>
                      <td>
                        {selectedTask.submissions[0].status === 'Approved' && <span><IoMdCheckmarkCircle style={{ color: 'green' }} /> Completed</span>}
                        {selectedTask.submissions[0].status === 'Pending' && <span><IoMdHourglass style={{ color: 'orange' }} /> Pending </span>}
                        {selectedTask.submissions[0].status === 'Rejected' && <span><IoMdCloseCircle style={{ color: 'red' }} /> Rejected</span>}
                        {selectedTask.submissions[0].status === 'Resubmission Requested' && <span><IoMdRepeat style={{ color: 'yellow' }} /> Resubmission Requested</span>}
                        {!['Approved', 'Pending', 'Rejected', 'Resubmission Requested'].includes(selectedTask.status) && '-'}
                      </td>
                      <td>{selectedTask.submissions[0].feedback ? selectedTask.submissions[0].feedback : '-'}</td>
                    </tr>
                  </tbody>
                </table>
                {selectedTask.submissions && selectedTask.submissions.length > 1 && (
                  <>
                    <h6>Past Submissions</h6>
                    <hr />
                    <table className='common-pg-submissions-table'>
                      <thead className='.thead-dark'>
                        <tr>
                          <th>Submissions</th>
                          <th>Date of Submission</th>
                          <th>Feedback</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedTask.submissions.slice(1).map((submission) => (
                          <tr key={submission.submissionId}>
                            <td>{submission.title}
                              <sub className='common-pg-details-link'>
                                <Link to={`${submission.taskId}/${submission.submissionId}/past`}>Details</Link>
                              </sub></td>
                            <td>{new Date(submission.date).toLocaleDateString('en-US', {
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                              hour: 'numeric',
                              minute: 'numeric'
                            })}</td>
                            <td>{selectedTask.feedback ? selectedTask.feedback : '-'}</td>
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

    </div>

  );
}
