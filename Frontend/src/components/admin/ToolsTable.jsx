import React, { useState, useEffect } from 'react';
import './ToolsTable.css';
import { useAuth } from '../../AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom';


const ToolsTable = () => {
    // State for storing tools fetched from the API
    const [tools, setTools] = useState([]);
    const {userId} = useAuth(); // Replace with actual admin ID logic

    // Fetch tools from the backend API
    useEffect(() => {
        const fetchTools = async () => {
            try {
                const response = await axios.get('http://localhost:5000/show/tools'); // Replace with your API endpoint
                
                // Filter tools by adminId
                const filteredTools = response.data.filter(tool => tool.adminId === userId);
                setTools(filteredTools);
                console.log(tools)
            } catch (error) {
                console.error('Error fetching tools:', error);
            }
        };

        fetchTools();
    }, [userId]);

    const handleBack = () => {
        window.history.back(); 
    };


    return (
        <div className="admin-dashboard common-pg-contents">
            {/* Header with Back and Add Tool buttons */}
            <div className="dashboard-header">
                <h2>Admin Dashboard</h2>
            </div>

            <div className="tools_button">
                <button className="back-button" onClick={handleBack}>Back</button>
                <Link to='/addTools'><button className="add-tool-button" >Add Tool</button></Link>
            </div>

            {/* Table displaying the tools */}
            <div className="tools_tab">
                <table className="tools-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Description</th>
                            <th>Quantity</th>
                            <th>Location</th>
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
                                    <td>{tool.location}</td>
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
