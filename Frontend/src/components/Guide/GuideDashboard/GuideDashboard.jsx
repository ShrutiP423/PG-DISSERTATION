import React from 'react';
import './GuideDashboard.css';
import { ProgressBar } from 'react-bootstrap';

const GuideDashboard = () => {
    const students = [
        { name: "Student 1", progress: 80 },
        { name: "Student 2", progress: 60 },
        { name: "Student 3", progress: 90 },
        { name: "Student 4", progress: 50 },
        { name: "Student 5", progress: 70 },
    ];

    const totalStudents = students.length;
    const completedStudents = students.filter(student => student.progress === 100).length;
    const workingStudents = totalStudents - completedStudents;

    return (
        <div className="Guide_Dashboard">
            <h2>Guide Dashboard</h2>

            <div className="Guide_Dashboard_overview">
                <div className="Guide_Dashboard_item">
                    <h3>Total Students mentored</h3>
                    <p>{totalStudents}</p>
                </div>
                <div className="Guide_Dashboard_item">
                    <h3>Currently Working Students</h3>
                    <p>{workingStudents}</p>
                </div>
                {/*<div className="Guide_Dashboard_item">
                    <h3>Completed Students</h3>
                    <p>{completedStudents}</p>
                </div>*/}
            </div>

            <div className="Guide_Dashboard_progress_section">
                <h2>Student Progress</h2>
                {students.map((student, index) => (
                    <div key={index} className="Guide_Dashboard_student_progress">
                        <h4>{student.name}</h4>
                        <ProgressBar now={student.progress} label={`${student.progress}%`} />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default GuideDashboard;
