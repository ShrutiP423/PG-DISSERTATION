import React, { useState, useEffect } from 'react';
import {Link } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import axios from 'axios';
import { IoMdCopy } from 'react-icons/io';
import { message } from 'antd';

export default function ShowMeetings() {
    const [meeting, setMeeting] = useState(null);
    const [loading, setLoading] = useState(true);
    const { userId } = useAuth()

    useEffect(() => {
        const fetchData = async () => {
            try {
                const meetResponse = await axios.get(`http://localhost:5000/${userId}/meet/meetings`);
                const meetingData = meetResponse.data;
                console.log(meetingData)
                setMeeting(meetingData);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
            setLoading(false)
        };

        fetchData();
    }, [userId]);

    const copyToClipboard = async (link) => {
        try {
            await navigator.clipboard.writeText(link);
            message.success('Link copied to clipboard!');
        } catch (err) {
            message.error('Failed to copy');
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);

        const day = String(date.getDate()).padStart(2, '0'); // Get day and pad with zero if necessary
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Get month and pad with zero
        const year = date.getFullYear(); // Get full year

        const hours = String(date.getHours()).padStart(2, '0'); // Get hours and pad with zero
        const minutes = String(date.getMinutes()).padStart(2, '0'); // Get minutes and pad with zero

        return `${day}/${month}/${year} ${hours}:${minutes}`;
    };

    return (
        <div className='common-pg-contents'>
            <nav aria-label="breadcrumb">
                <ol className="breadcrumb">
                    <li className="breadcrumb-item active" aria-current="page">Meetings</li>
                </ol>
            </nav>
            <div className='common-pg-submissions-content'>
                {loading ? (
                    <p>Loading...</p> // Show loading message
                ) : (
                    <>
                        <div className="common-pg-submissions">
                            <div className='common-pg-submissions-header'><h6>Meetings</h6><button className='meeting-btn'><Link to={`schedule-meeting`}>Add</Link></button>
                            </div>
                            <hr />
                            {meeting ? (
                                <table className='common-pg-submissions-table'>
                                    <thead>
                                        <tr>
                                            <th>Topic</th>
                                            <th>Meeting Id</th>
                                            <th>Password</th>
                                            <th>Start Date-Time</th>
                                            <th>Duration</th>
                                            <th>Agenda</th>
                                            <th>invite link</th>
                                            <th>Start URL</th>
                                            {/* <th>Outcome</th> */}
                                        </tr>
                                    </thead>
                                    {/* cdn.html?name=V2luMTAjY2hyb21lLzEyOC4wLjAuMA%3D%3D&mn=89850380799&email=&pwd=S5DN9s&role=0&lang=en-US&signature=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzZGtLZXkiOiI3NGdMVlR0NVF4bXFLdjdpSUZvYUlBIiwiaWF0IjoxNzI1MjIxMzM0LCJleHAiOjE3MjUyMjg1MzQsIm1uIjo4OTg1MDM4MDc5OSwicm9sZSI6MH0.vgSej_uES_PKU6HTp2Dq2_tKLOSfIeNuQS4bBC7wjPk&china=0&sdkKey=74gLVTt5QxmqKv7iIFoaIA */}
                                    <tbody>
                                        {meeting.map((meet) => (
                                            <tr key={meet.id}> {/* Assuming each meeting has a unique id */}
                                                <td>{meet.topic}</td>
                                                <td>{meet.id}</td>
                                                <td>{meet.password}</td>
                                                <td>{formatDate(meet.start_time)}</td>
                                                <td>{meet.duration}</td>
                                                <td>{meet.agenda}</td>
                                                <td>
                                                    <div>
                                                        <a href={meet.join_url} target='_blank'>
                                                            {meet.join_url.slice(0, 20)}
                                                        </a>
                                                    </div>
                                                    <div>
                                                        <IoMdCopy className='meet-copy-link' onClick={() => copyToClipboard(meet.join_url)} />
                                                    </div>
                                                </td>
                                                <td>
                                                    <div>
                                                        <a href={meet.start_url} target='_blank'>{meet.start_url.slice(0, 20)}</a>
                                                    </div>
                                                    <div>
                                                        <IoMdCopy className='meet-copy-link' onClick={() => copyToClipboard(meet.start_url)} />
                                                    </div>
                                                </td>
                                                {/* <td>
                                            <form>
                                                <textarea name="outcome" id={`outcome-${meet.id}`}></textarea> 
                                            </form>
                                        </td> */}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (<>
                                <p>No meetings available.</p></>
                            )}

                        </div>
                    </>)}
            </div>

        </div>
    )
}
