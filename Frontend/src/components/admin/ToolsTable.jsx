import React, { useState, useEffect } from 'react';
import './ToolsTable.css';
import { useAuth } from '../../AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { IoIosArrowBack, IoIosCreate, IoIosTrash } from 'react-icons/io';


const ToolsTable = () => {
    const [tools, setTools] = useState([]);
    const { userId } = useAuth();
    useEffect(() => {
        const fetchTools = async () => {
            try {
                const response = await axios.get('http://localhost:5000/show/tools');
                const filteredTools = response.data.filter(tool => tool.adminId === userId);
                setTools(filteredTools);
                console.log(filteredTools)
            } catch (error) {
                console.error('Error fetching tools:', error);
            }
        };

        fetchTools();
    }, [userId]);

    const handleBack = () => {
        window.history.back();
    };

    const onDelete = async (toolid) => {
        try {
            console.log(toolid)
            const response = await axios.delete(`http://localhost:5000/${toolid}/deleteTools`);
            if (response.status === 200) {
                console.log('Tool deleted successfully!');
                setTools(tools.filter(tool => tool.toolid !== toolid));
                // setShowDeleteSuccessAlert(true);
                // setShowDeleteErrorAlert(false);
            } else {
                console.error('Failed to delete tool');
                // setShowDeleteSuccessAlert(false);
                // setShowDeleteErrorAlert(true);
            }
        } catch (error) {
            console.error('Error deleting tool:', error);
            // setShowDeleteSuccessAlert(false);
            // setShowDeleteErrorAlert(true);
        }
    };


    return (
        <div className="common-pg-contents">
            <div className="back-arrow-div" >
                <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span></div>
            <div className="dashboard-header">
                <h2>Admin Dashboard</h2>
                <div className="tools_button">
                    <Link to='addTools'><button className="add-tool-button" >Add Tool</button></Link>
                </div>

            </div>



            <div className="tools_tab">
                <table className="tools-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Quantity</th>
                            <th>Available Quantity</th>
                            <th>Location</th>
                            <th>Price per hour</th>
                            <th>Price per quantity</th>
                            <th>Reusability</th>
                            <th>Last Replenishment Date</th>
                            <th>Edit</th>
                            <th>Delete</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tools.length > 0 ? (
                            tools.map(tool => (
                                <tr key={tool.toolid}>
                                    <td>{tool.toolid}</td>
                                    <td>{tool.toolName}</td>
                                    <td>{tool.description}</td>
                                    <td>{tool.quantity}</td>
                                    <td>{tool.available_quantity}</td>
                                    <td>{tool.location}</td>
                                    <td>{tool.price_per_hour}</td>
                                    <td>{tool.price_per_quantity}</td>
                                    <td>{tool.reusability}</td>
                                    <td>{new Date(tool.last_replenishment_date).toLocaleDateString('en-US', {
                                        day: 'numeric',
                                        month: 'long',
                                        year: 'numeric',
                                        hour: 'numeric',
                                        minute: 'numeric'
                                    })}</td>
                                    <td>
                                        <Link to={`editTool/${tool.toolid}`}>
                                            <IoIosCreate />
                                        </Link>
                                    </td>
                                    <td>
                                        <IoIosTrash onClick={() => onDelete(tool.toolid)} className='common-pg-del-task-btn' />
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5">No tools found for this admin.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ToolsTable;
