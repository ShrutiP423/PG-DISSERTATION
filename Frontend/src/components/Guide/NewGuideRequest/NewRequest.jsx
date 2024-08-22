import React, { useEffect, useState } from 'react';
import './NewGuideRequest.css';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../../AuthContext';

const NewRequest = () => {
    const [request, setRequests] = useState([]);
    const [dissertations, setDissertations] = useState({});
    const [loading, setLoading] = useState(true);
    const { userId } = useAuth()

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`http://localhost:5000/requests/${userId}`)
                const fetchedRequests = response.data.filter(request => request.acceptance === 0) || [];
                setRequests(fetchedRequests);
                console.log("Request", request);

                const dissertationPromises = fetchedRequests.map(async (request) => {
                    try {
                        const dissertationResponse = await axios.get(`http://localhost:5000/dissertation/${request.studentId}`);
                        console.log("Req.stuId", request.studentId);
                        console.log("diss", dissertationResponse.data);
                        return { studentId: request.studentId, data: dissertationResponse.data };

                    } catch (error) {
                        if (error.response && error.response.status === 404) {
                            console.log(`Dissertation not found for studentId: ${request.studentId}`);
                            return { studentId: request.studentId, data: [] };
                        } else {
                            console.error(`Error fetching dissertation for studentId: ${request.studentId}`, error);
                            return { studentId: request.studentId, data: [] };
                        }
                    }
                });

                const dissertationResults = await Promise.all(dissertationPromises);
                const dissertationData = dissertationResults.reduce((acc, result) => {
                    acc[result.studentId] = result.data || [];
                    return acc;
                }, {});

                setDissertations(dissertationData);
                console.log("Dissertations", dissertations);
            } catch (error) {
                console.error("Error fetching requests: ", error);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const handleDecision = async (studentId, guideId, decision) => {
        try {
            await axios.put(`http://localhost:5000/requests/${studentId}/${guideId}/decision`, { decision });
            setRequests(request.filter(request => request.studentId !== studentId));
            fetchData()
        } catch (error) {
            console.error("Error updating decision", error);
        }
    };
    /**   const requests = [
           { name: 'Student 1', thesis: 'Thesis Topic 1',email:'stu1@gmail.com',img:'https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' },
           { name: 'Student 2', thesis: 'Thesis Topic 2',email:'stu2@gmail.com',img:'https://offertabs.s3.amazonaws.com/offer/qy9s4z/large/810_1920_6095afa41d80b-SeniorPic.JPG' },
           { name: 'Student 3', thesis: 'Thesis Topic 3',email:'stu3@gmail.com',img:'https://purepng.com/public/uploads/large/purepng.com-female-studentstudenteducationalinstitutionstudentsuniversity-studentschoolfemale-student-142152692239821ad6.png' },
           { name: 'Student 1', thesis: 'Thesis Topic 1',email:'stu1@gmail.com',img:'https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' },
           { name: 'Student 2', thesis: 'Thesis Topic 2',email:'stu2@gmail.com',img:'https://offertabs.s3.amazonaws.com/offer/qy9s4z/large/810_1920_6095afa41d80b-SeniorPic.JPG' },
           { name: 'Student 3', thesis: 'Thesis Topic 3',email:'stu3@gmail.com',img:'https://purepng.com/public/uploads/large/purepng.com-female-studentstudenteducationalinstitutionstudentsuniversity-studentschoolfemale-student-142152692239821ad6.png' },
          
       ]; */
    return (
        <div className='common-pg-contents'>
            <div className='new_request'>
                <h2>New Student Requests</h2>
                {request.length === 0 ? (
                    <p>No request found</p>
                ) : (
                    <div className="new_request_container">
                        {request.map((request) => (
                            <div key={request.studentId} className="new_request_card">
                                {/* <div class="new_request_profile-picture">
                                <img src="https://thepracticaldev.s3.amazonaws.com/i/sldkglekmnqc4outtfqd.jpg" />
                            </div>
                           */} {Array.isArray(dissertations[request.studentId]) && dissertations[request.studentId].length > 0 ? (
                                    <div>
                                        {dissertations[request.studentId].map((dissertation, index) => (
                                            <div key={index} class="new_request_user-details">
                                                <h2>Student Name: {dissertation.sname}</h2>
                                                <p>Student Id: {dissertation.studentId}</p>
                                                <p>Topic: {dissertation.topic}</p>
                                                <p>Details: <Link>Open file</Link></p>
                                            </div>
                                        ))}

                                    </div>
                                ) : (
                                    <p>No dissertation Data found for this student.</p>
                                )}

                                <div class="new_request-request-actions">
                                    <button onClick={() => handleDecision(request.studentId, userId, 1)} class="button button-primary">Accept</button>
                                    <button onClick={() => handleDecision(request.studentId, userId, 2)} class="button button-secondary">Decline</button>
                                </div>

                            </div>
                        ))}
                    </div>
                )}

            </div></div>
    );
}

export default NewRequest;
