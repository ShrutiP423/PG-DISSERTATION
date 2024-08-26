import React, { useState, useEffect } from 'react';
import { FaEdit, FaMinusCircle, FaPlus } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../../../AuthContext';
import axios from 'axios';

const getPriorityColor = (priority) => {
    switch (priority) {
        case 'High':
            return 'red';
        case 'Medium':
            return 'orange';
        case 'Low':
            return 'yellow';
    }
}

const SubmitFor = () => {
    const [tasks, setTasks] = useState([]);
    const [submission, setSubmissions] = useState([]);
    const { userId } = useAuth()

    //Fetch tasks details
    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const taskResponse = await axios.get(`http://localhost:5000/${userId}/tasks`);
                const tasksData = taskResponse.data;
                setTasks(tasksData);

                const submissionPromises = tasksData.map(async (submission) => {
                    try {
                       const submissionResponse = await axios.get(`http://localhost:5000/submissions/${submission.submissionId}`);
                       console.log("Diss.stuId", submission.submissionId);
                       console.log("student", submissionResponse.data);
     
                       return { submissionId: submission.submissionId, data: submissionResponse.data };
                    } catch (error) {
                       if (error.response && error.response.status === 404) {
                          console.log(`Student not found for studentId: ${submission.submissionId}`);
                          return { studentId: submission.submissionId, data: [] };
                       } else {
                          console.error(`Error fetching student for studentId: ${submission.studentId}`, error);
                          return { studentId: dissertation.studentId, data: [] };
                       }
                    }
                 });
     
                 const submissionResults = await Promise.all(submissionPromises);
                 const submissionData = submissionResults.reduce((acc, result) => {
                    acc[result.submissionId] = result.data || [];
                    return acc;
     
                 }, {});
                 setSubmissions(submissionData)
            } catch (error) {
                console.error('Error fetching tasks:', error);
            }
        };

        fetchTasks();
    }, [userId]);


    if (!tasks) {
        return <div className="common-pg-contents"><p>Loading...</p></div>;
    }



    return (
        <div className='common-pg-contents'>
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to={`/${userId}/studentguide`}>Dissertation</Link></li>
                    <li className="breadcrumb-item active" aria-current="page">Add Submission</li>
                </ol>
            </nav>

            <div className="common-pg-progress-section row container-fluid">
                <div className="common-pg-progress-table-div common-pg-submissions col-sm-12">
                    <table className='common-pg-submissions-table'>
                        <thead>
                            <tr>
                                <th>Task</th>
                                <th>Description</th>
                                <th>Due Date</th>
                                <th>Add</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks && tasks.map((task) => (
                                <tr key={task.taskId}>
                                    <td>{task.taskName}</td>
                                    <td><p>{task.description}</p></td>
                                    <td>{new Date(task.endDate).toLocaleDateString('en-US', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                        hour: 'numeric',
                                        minute: 'numeric'
                                    })}</td>
                                    <td>
                                        {task.submissionId ? (
                                            submission.status === 'Pending' ? (
                                                <span>Last submission not checked</span>
                                            ) : (
                                                task.status !== 'Approved' ? (
                                                    <span><Link to={`${task.taskId}/add-work`}><FaPlus /></Link></span>
                                                ) : (
                                                    <span>Approved</span>
                                                )
                                            )
                                        ) : (
                                            <Link to={`${task.taskId}/add-work`}><FaPlus /></Link>
                                        )}
                                    </td>


                                    <td>{task.submissionId ? 'Submitted' : 'Pending'}</td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            </div></div>
    );
};

export default SubmitFor;
