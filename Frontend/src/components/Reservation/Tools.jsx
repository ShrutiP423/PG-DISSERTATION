import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Tools.css';
import { Link, useNavigate } from 'react-router-dom';
import { IoIosArrowBack, IoIosCalendar } from 'react-icons/io';
import {ClipLoader} from 'react-spinners'


function Tools() {
    const [tools, setTools] = useState([]);
    const navigate = useNavigate()
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        axios.get('http://localhost:5000/show/tools')
            .then(response => {
                setTools(response.data);
            })
            .catch(error => {
                console.error('There was an error fetching the tools!', error);
            })
            .finally(() => {  
                setLoading(false); 
            });
    }, []);

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <div className="common-pg-contents">
            {loading ? (<>
                <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} className='loader' />
                <p>Loading...</p>
            </>) : (<>
                <div className="back-arrow-div" >
                    <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span></div>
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
            </>)}

        </div>
    );
}

export default Tools;
