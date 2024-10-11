import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Tools.css';
import { Link } from 'react-router-dom';


function Tools() {
    const [tools, setTools] = useState([]);

    useEffect(() => {
        axios.get('http://localhost:5000/show/tools')
            .then(response => {
                setTools(response.data);
            })
            .catch(error => {
                console.error('There was an error fetching the tools!', error);
            });
    }, []);

    return (
        <div className="tools-container">
            <h2 className="tools-title">Available Tools</h2>
            <div className="tools-list">
                {tools.map((tool, index) => (
                    <div key={index} className="tool-item">
                        <div>
                            <h3>{tool.toolName}</h3>
                            <hr />
                            <p>{tool.description}</p>
                            <p>Quantity: {tool.quantity}</p>
                            <p>Location: {tool.location}</p>
                  
                        </div>
                        <div>
                            <Link to={`/${tool.toolid}/reserve`}><button className="reserve-button">Reserve</button></Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Tools;
