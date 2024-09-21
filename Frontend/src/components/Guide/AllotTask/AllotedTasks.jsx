import React, { useState, useEffect } from 'react';
import { FaEdit, FaMinusCircle } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import './AllotTask.css';
import axios from 'axios';
import { useAuth } from '../../../AuthContext';

const getPriorityColor = (priority) => {
    switch (priority) {
        case 'High':
            return 'red';
        case 'Medium':
            return 'orange';
        case 'Low':
            return 'yellow';
        default:
            return 'grey'; // fallback in case priority isn't set
    }
};

const AllotedTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [showDeleteSuccessAlert, setShowDeleteSuccessAlert] = useState(false);
    const [showDeleteErrorAlert, setShowDeleteErrorAlert] = useState(false);
    const { studentId } = useParams();
    const { userId } = useAuth();

    // Fetch tasks details
    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/${studentId}/tasks`);
                setTasks(response.data);
                console.log("Task", tasks);
            } catch (error) {
                console.error('Error fetching tasks:', error);
            }
        };

        fetchTasks();
    }, [studentId]);

    // Delete a Task
    const onDelete = async (taskId) => {
        try {
            console.log(taskId)
            const response = await axios.delete(`http://localhost:5000/allottask/${studentId}/delete/${taskId}`);
            if (response.status === 200) {
                console.log('Task deleted successfully!');
                setTasks(tasks.filter(task => task.taskId !== taskId));
                setShowDeleteSuccessAlert(true);
                setShowDeleteErrorAlert(false);
            } else {
                console.error('Failed to delete task');
                setShowDeleteSuccessAlert(false);
                setShowDeleteErrorAlert(true);
            }
        } catch (error) {
            console.error('Error deleting task:', error);
            setShowDeleteSuccessAlert(false);
            setShowDeleteErrorAlert(true);
        }
    };

    return (
        <div className="common-pg-contents">
            <div className="alloted_Task">
                <h2>Task Allotted</h2>
                {showDeleteSuccessAlert && (
                    <div className="alert alert-success" role="alert">
                        Task deleted successfully!
                    </div>
                )}
                {showDeleteErrorAlert && (
                    <div className="alert alert-danger" role="alert">
                        Failed to delete task. Please try again.
                    </div>
                )}

                <div className="alloted_task_conatiner row container-fluid">
                    <div className="alloted_task_button">
                        <Link to={`/${userId}/mentorprofile/ongoing`}>
                            <button>Back</button>
                        </Link>
                        <Link to={`addTask`}>
                            <button>Add Task</button>
                        </Link>
                    </div>
                    <div className="alloted_task_main col-sm-11">
                        <table className='alloted_task_table'>
                            <thead>
                                <tr>
                                    <th>Task</th>
                                    <th>Description</th>
                                    <th>Period</th>
                                    <th>Priority</th>
                                    <th>Max Credits</th>
                                    <th>Edit</th>
                                    <th>Delete</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks && tasks.map((task) => (
                                    <tr key={task.taskId}>
                                        <td>{task.taskName}</td>
                                        <td>{task.description}</td>
                                        <td>
                                            {new Date(task.startDate).toLocaleDateString('en-US', {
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
                                            })}
                                        </td>
                                        <td>
                                            <div className='priority' style={{ backgroundColor: getPriorityColor(task.priority) }}>
                                                {task.priority}
                                            </div>
                                        </td>
                                        <td>{task.maxCredits}</td>
                                        <td>
                                            <Link to={`update/${task.taskId}`}>
                                                <FaEdit />
                                            </Link>
                                        </td>
                                        <td>
                                            <FaMinusCircle onClick={() => onDelete(task.taskId)} className='common-pg-del-task-btn' />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AllotedTasks;
