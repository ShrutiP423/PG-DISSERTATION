import React, { useState, useEffect } from 'react';
import { FaEdit, FaMinusCircle, FaPlus } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../../AuthContext';
import axios from 'axios';
import { message } from 'antd';

const SubmitFor = () => {
    const [tasks, setTasks] = useState([]);
    const [submissions, setSubmissions] = useState({});
    const [allowed, setAllowed] = useState(false); // Change to boolean
    const [loading, setLoading] = useState(true);
    const { userId } = useAuth();

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const taskResponse = await axios.get(`http://localhost:5000/${userId}/tasks`);
                const tasksData = taskResponse.data;
                setTasks(tasksData);

                // Fetch submissions for tasks with submissionId
                const submissionPromises = tasksData.map(async (task) => {
                    if (task.submissionId) {
                        try {
                            const subResponse = await axios.get(`http://localhost:5000/submissions/${task.submissionId}`);
                            return { taskId: task.taskId, data: subResponse.data };
                        } catch (error) {
                            if (error.response && error.response.status === 404) {
                                message.error(`Submission not found for submissionId: ${task.submissionId}`);
                            } else {
                                message.error(`Error fetching submission for submissionId: ${task.submissionId}`);
                            }
                            return { taskId: task.taskId, data: {} };
                        }
                    }
                    return { taskId: task.taskId, data: {} };
                });

                const submissionResults = await Promise.all(submissionPromises);
                const submissionData = submissionResults.reduce((acc, result) => {
                    acc[result.taskId] = result.data || {};
                    return acc;
                }, {});
                setSubmissions(submissionData);

                // Fetch allowed status for final submission
                const finalSubResponse = await axios.get(`http://localhost:5000/${userId}/final-submission`);
                setAllowed(finalSubResponse.data.allowed === '1'); // Check if allowed is '1' or not
                setLoading(false);
                console.log('allow:', allowed)
            } catch (error) {
                message.error({
                    content: 'Error fetching tasks',
                    duration: 3});
                setLoading(false);
            }
        };

        fetchTasks();
    }, [userId]);

    if (loading) {
        return <div className="common-pg-contents"><p>Loading...</p></div>;
    }

    return (
        <div className='common-pg-contents'>
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to={`/${userId}/studentdashboard`}>Dissertation</Link></li>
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
                            {tasks.map((task) => {
                                const submission = submissions[task.taskId];
                                const submissionStatus = submission.status || 'Unknown';

                                return (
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
                                            {
                                                Array.isArray(submissions[task.taskId]) && submissions[task.taskId].length > 0 ? (
                                                    submissions[task.taskId].map((sub, index) => (
                                                        sub.status === 'Pending' ? (
                                                            <span key={index}>Last submission not checked</span>
                                                        ) : (
                                                            task.status !== 'Approved' ? (
                                                                <span key={index}>
                                                                    {task.taskName === 'Final Submission' && allowed ? (
                                                                        <Link to={`${task.taskId}/add-work`}><FaPlus /></Link>
                                                                    ) : (
                                                                        <Link to={`${task.taskId}/add-work`}><FaPlus /></Link> // Always show plus for other tasks
                                                                    )}
                                                                </span>
                                                            ) : (
                                                                <span key={index}>Approved</span>
                                                            )
                                                        )
                                                    ))
                                                ) : (
                                                    task.taskName === 'Final Submission' ? (
                                                        allowed ? (
                                                            <Link to={`${task.taskId}/add-work`}><FaPlus /></Link>
                                                        ) : (
                                                            <div>Not allowed yet</div>
                                                        )) : (
                                                        <Link to={`${task.taskId}/add-work`}><FaPlus /></Link> // Always show plus for other tasks
                                                    )
                                                )
                                            }
                                        </td>
                                        <td>{task.submissionId ? 'Submitted' : 'Pending'}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default SubmitFor;
