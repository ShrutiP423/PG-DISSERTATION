import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../../../AuthContext';
import axios from 'axios';

export default function ShowMeetings() {
    const [meeting, setMeeting] = useState(null);
    const { userId } = useAuth()

    useEffect(() => {
        const fetchData = async () => {
            try {
                const meetResponse = await axios.get(`http://localhost:5000/${userId}/meet/meetings`);
                const meetingData = meetResponse.data;
                console.log(meetingData, meetResponse)
                setMeeting(meetingData);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, [userId]);

    const generateJoinUrl = (uuid, mn, pwd) => {
        const baseUrl = 'http://localhost:3000/cdn.html';
        const params = new URLSearchParams({
            name: uuid, // Example encoded name parameter
            mn: mn, // Example meeting number
            email: '', // Example email
            pwd: pwd, // Example password
            role: '0', // Example role
            lang: 'en-US', // Example language
            
            china: '0', // Example China flag
            sdkKey: '74gLVTt5QxmqKv7iIFoaIA' // Example SDK key
        });

        return `${baseUrl}?${params.toString()}`;
    };

    return (
        <div className='common-pg-contents'>
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item"><Link to={`/${userId}/studentguide`}>Dissertation</Link></li>
                    <li className="breadcrumb-item active" aria-current="page">Submissions</li>
                </ol>
            </nav>
            <div className='common-pg-submissions-content'>
                <div className="common-pg-submissions">
                    <div className='common-pg-submissions-header'><h6>Meetings</h6><button className='meeting-btn'><Link to={`schedule-meeting`}>Add</Link></button>
                    </div>
                    <hr />
                    {meeting ? (
                        <table className='common-pg-submissions-table'>
                            <thead>
                                <tr>
                                    <th>Topic</th>
                                    <th>Start Time</th>
                                    <th>Duration</th>
                                    <th>Agenda</th>
                                    <th>Join URL</th>
                                    <th>Outcome</th>
                                </tr>
                            </thead>
                            {/* cdn.html?name=V2luMTAjY2hyb21lLzEyOC4wLjAuMA%3D%3D&mn=89850380799&email=&pwd=S5DN9s&role=0&lang=en-US&signature=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzZGtLZXkiOiI3NGdMVlR0NVF4bXFLdjdpSUZvYUlBIiwiaWF0IjoxNzI1MjIxMzM0LCJleHAiOjE3MjUyMjg1MzQsIm1uIjo4OTg1MDM4MDc5OSwicm9sZSI6MH0.vgSej_uES_PKU6HTp2Dq2_tKLOSfIeNuQS4bBC7wjPk&china=0&sdkKey=74gLVTt5QxmqKv7iIFoaIA */}
                            <tbody>
                                {meeting.map((meet) => (
                                    <tr key={meet.id}> {/* Assuming each meeting has a unique id */}
                                        <td>{meet.topic}</td>
                                        <td>{meet.start_time}</td>
                                        <td>{meet.duration}</td>
                                        <td>{meet.agenda}</td>
                                        <td><a href={generateJoinUrl(meet.uuid, meet.id, meet.password)} target="_blank" rel="noopener noreferrer">
                                            Join Meeting
                                        </a></td>
                                        <td>
                                            <form>
                                                <textarea name="outcome" id={`outcome-${meet.id}`}></textarea> {/* Unique id for textarea */}
                                            </form>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p>No meetings available.</p>
                    )}

                </div>

            </div>

        </div>
    )
}
