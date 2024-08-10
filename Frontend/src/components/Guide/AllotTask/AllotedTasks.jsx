import React, { useState, useEffect } from 'react';
import { FaEdit, FaMinusCircle } from 'react-icons/fa';
import { Link, useParams } from 'react-router-dom';
import './AllotTask.css';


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

const AllotedTasks = () => {
    const [tasks, setTasks] = useState([]);
    const { studentId } = useParams();
    const studentid = studentId;
    const [showDeleteSuccessAlert, setShowDeleteSuccessAlert] = useState(false);
    const [showDeleteErrorAlert, setShowDeleteErrorAlert] = useState(false);

    //Fetch tasks details
    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const response = await fetch(`http://localhost:8080/${studentid}/progress`);
                if (!response.ok) {
                    throw new Error('Failed to fetch tasks');
                }
                const data = await response.json();
                setTasks(data);
            } catch (error) {
                console.error('Error fetching tasks:', error);
            }
        };

        fetchTasks();
    }, [studentid]);

    //Delete a Task
    const onDelete = async (taskid) => {
        try {
            const response = await fetch(`http://localhost:8080/allottask/${studentid}/delete/${taskid}`, {
                method: 'DELETE'
            });
            if (response.ok) {
                console.log('Task deleted successfully!');
                setShowDeleteSuccessAlert(true);
                setShowDeleteErrorAlert(false);
                setTasks(tasks.filter(task => task.id !== taskid));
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
    const task = [
        { name: 'Student 1', thesis: 'Thesis Topic 1',email:'stu1@gmail.com',img:'https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' },
        { name: 'Student 2', thesis: 'Thesis Topic 2',email:'stu2@gmail.com',img:'https://offertabs.s3.amazonaws.com/offer/qy9s4z/large/810_1920_6095afa41d80b-SeniorPic.JPG' },
        { name: 'Student 3', thesis: 'Thesis Topic 3',email:'stu3@gmail.com',img:'https://purepng.com/public/uploads/large/purepng.com-female-studentstudenteducationalinstitutionstudentsuniversity-studentschoolfemale-student-142152692239821ad6.png' },
        { name: 'Student 1', thesis: 'Thesis Topic 1',email:'stu1@gmail.com',img:'https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' },
        { name: 'Student 2', thesis: 'Thesis Topic 2',email:'stu2@gmail.com',img:'https://offertabs.s3.amazonaws.com/offer/qy9s4z/large/810_1920_6095afa41d80b-SeniorPic.JPG' },
        { name: 'Student 3', thesis: 'Thesis Topic 3',email:'stu3@gmail.com',img:'https://purepng.com/public/uploads/large/purepng.com-female-studentstudenteducationalinstitutionstudentsuniversity-studentschoolfemale-student-142152692239821ad6.png' },
       
    ];
    return (
        
        <div className="alloted_Task">
            <h2>Task Alloted</h2>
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
                <Link to={`/mentorprofile`}><button >Back</button></Link>
                <Link to={`/mentorprofile/ongoing/allottask/${studentid}`}><button >Add Task</button></Link>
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
                            {task && task.map((task) => (
                                <tr key={task.id}>
                                    <td>{task.taskName}</td>
                                    <td>{task.taskDescription}</td>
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
                                    <td><div className='priority' style={{ backgroundColor: getPriorityColor(task.priority) }}>{task.priority}</div></td>
                                    <td>{task.maxCredits}</td>
                                    <td><Link to={`/mentorprofile/ongoing/allottask/${studentid}/update/${task.id}`}><FaEdit /></Link></td>
                                    <td><FaMinusCircle onClick={() => onDelete(task.id)} className='common-pg-del-task-btn'/></td>
                                </tr>
                            ))}

                        </tbody>
                    </table>
                </div>
            </div></div>
    );
};

export default AllotedTasks;
