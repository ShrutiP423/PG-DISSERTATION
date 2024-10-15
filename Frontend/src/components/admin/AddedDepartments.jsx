import React, { useState, useEffect } from 'react';
import './AddedDepartments.css';
import { useAuth } from '../../AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';

const AddedDepartments = () => {
    const [departments, setDepartments] = useState([]);
    const { userId } = useAuth();

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const user = await axios.get(`http://localhost:5000/${userId}/guide`);
                console.log(user.data[0].collegeId)
                const clgId = user.data[0].collegeId
                const response = await axios.get(`http://localhost:5000/${clgId}/show/departments`);
                /*console.log(response.data[0])*/
                setDepartments(response.data);
                console.log(departments);
            } catch (error) {
                console.error('Error fetching departments:', error);
            }
        };

        fetchDepartments();
    }, [userId]);

    const handleBack = () => {
        window.history.back();
    };

    return (
        <div className="admin-dashboard">
            <div className="dashboard-header">
                <h2>Admin Dashboard - Departments</h2>
            </div>

            <div className="departments_button">
                <button className="back-button" onClick={handleBack}>Back</button>
                <Link to='/addDepartments'><button className="add-department-button" >Add Department</button></Link>
            </div>

            <div className="departments_tab">
                <table className="departments-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Department Name</th>

                        </tr>
                    </thead>
                    <tbody>
                        {departments.length > 0 ? (
                            departments.map(department => (
                                <tr key={department.departmentId}>
                                    <td>{department.departmentId}</td>
                                    <td>{department.departmentName}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="2">No departments found for this admin.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AddedDepartments;
