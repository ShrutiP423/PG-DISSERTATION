import React, { useState, useEffect } from 'react';
// import 'bootstrap/dist/css/bootstrap.min.css'
import './progress.css'
import { FaDownload, FaList } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import CircularProgressBar from './CircularProgressBar';
import { message } from 'antd';
import { IoIosArrowBack } from 'react-icons/io';
import { ClipLoader } from 'react-spinners';
import axios from 'axios';

// const tasks = [
//   { task: 'Task 1', status: 'On Track', progress: '100%', date: '2022-03-10', priority: 'High', approvalStage: 'Approved', mentor: 'John Doe' },
//   { task: 'Task 2', status: 'Delayed', progress: '50%', date: '2022-03-15', priority: 'Medium', approvalStage: 'Pending Approval', mentor: 'Jane Smith' },
//   // Add more tasks as needed
// ];


const getStatusColor = (status) => {
  switch (status.toLowerCase()) {
    case 'pending':
      return 'yellow';
    case 'delayed':
      return 'red';
    case 'on track':
      return 'green';
    case 'approved':
      return 'green';
    default:
      return 'black';
  }
};

const getPriorityColor = (priority) => {
  switch (priority.toLowerCase()) {
    case 'high':
      return 'red';
    case 'medium':
      return 'orange';
    case 'low':
      return 'yellow';
  }
}

const getApprovalColor = (approval) => {
  switch (approval) {
    case 'Approved':
      return 'lightgreen';
    case 'Rejected':
      return 'red';
    case 'Pending':
      return 'yellow';
  }
}

const Progress = () => {
  const [tasks, setTasks] = useState([]);
  const [percentage, setPercentage] = useState(0);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { userId } = useParams();
  const [completeTasks, setCompleteTasks] = useState(0);
  const [totalTasks, setTotalTasks] = useState(0);
  const [credits, setCredits] = useState(0);
  const [totalCredits, setTotalCredits] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setPercentage(prevPercentage => (prevPercentage + 10) % 100);
    }, 1000);

    return () => clearInterval(interval);
  }, []);




  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await axios.post(`http://localhost:5000/${userId}/progressReport`);

        if (response.status === 200) {
          const data = response.data
          console.log(data)
          setTasks(data.tasks); // Assuming the response contains tasks in a "tasks" array
        }


      } catch (error) {
        console.error('Error fetching progress report:', error);
        // console.error('Error fetching progress report');
      }
      setLoading(false)
    };

    fetchTasks();
  }, [userId]);

  useEffect(() => {
    let total = tasks.length;
    let complete = 0;
    let credit = 0;
    let totalCredit = 0
    tasks.forEach(task => {
      if (task.approvalStage === 'Approved') {
        complete++;
      }
      credit += task.revCredits;
      totalCredit += task.maxCredits;
      setTotalCredits(totalCredit);
      setCredits(credit);
      setCompleteTasks(complete);
      setTotalTasks(total);
    });
  })

  const pendingTasks = totalTasks - completeTasks;
  const completeProgress = (completeTasks / totalTasks) * 100 || 0;
  const pendingProgress = (pendingTasks / totalTasks) * 100 || 0;
  const creditProgress = (credits / totalCredits) * 100 || 0;

  const timelineData = [
    { title: 'Step 1', progress: 20 },
    { title: 'Step 2', progress: 50 },
    { title: 'Step 3', progress: 80 },
    { title: 'Step 4', progress: 100 }
  ];

  const handleBack = () => {
    window.history.back()
  }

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
      ) : (<>
        <div className="container common-pg-progress-section row">

          <div>
            <div className="common-pg-progress-table-div col-sm-12">
              <table className='common-pg-progress-table'>
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Priority</th>
                    <th>Max Credits</th>
                    <th>Received Credits</th>
                    {/* <th>Approval Stage</th> */}
                  </tr>
                </thead>
                <tbody>
                  {tasks && tasks.map((task) => (
                    <tr key={task.taskId}>
                      <td>{task.taskName}</td>
                      <td><span className="common-pg-status-dot" style={{ backgroundColor: getStatusColor(task.status) }}></span>{task.status}</td>
                      <td>{new Date(task.startDate).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: 'numeric'
                      })} <br /> to <br /> {new Date(task.endDate).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: 'numeric',
                        minute: 'numeric'
                      })}</td>
                      <td><div className='common-pg-priority' style={{ backgroundColor: getPriorityColor(task.priority) }}>{task.priority}</div></td>
                      <td>{task.maxCredits}</td>
                      <td>{task.revCredits}</td>
                      {/* <td><div className='common-pg-approval' style={{ backgroundColor: getApprovalColor(task.approvalStage) }}>{task.approvalStage}</div></td> */}
                    </tr>
                  ))}

                </tbody>
              </table>
            </div>
          </div>

        </div>
      </>)}

    </div>
  );
};

export default Progress;
