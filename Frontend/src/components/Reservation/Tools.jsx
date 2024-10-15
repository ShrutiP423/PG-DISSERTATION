import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Tools.css';
import { Link } from 'react-router-dom';
import { IoIosCalendar } from 'react-icons/io';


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
        <div className="common-pg-contents">
            <h2 className="tools-title">Tools</h2>
            <div className="tools-list">
                {tools.map((tool) => (
                    <div key={tool.toolid} className="tool-item">
                        <div>
                            <h3>{tool.toolName}</h3>
                            <hr />
                            <p>{tool.description}</p>
                            <p>Quantity: {tool.available_quantity}</p>
                            <p>Location: {tool.location}</p>
                            <p>Price per hour: {tool.price_per_hour}</p>
                            <p>Price per quantity: {tool.price_per_quantity}</p>
                            <p>View Availabitity <Link to={`toolCalendar?toolId=${tool.toolid}`}><IoIosCalendar /></Link></p>
                        </div>
                        <div>
                            <Link to={`${tool.toolid}/reserve-tool`}><button className="reserve-button">Reserve</button></Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Tools;
