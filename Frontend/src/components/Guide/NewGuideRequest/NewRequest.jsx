import React, { useEffect, useState } from 'react';
import './NewGuideRequest.css';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../../AuthContext';
import DissertationModal from './DissertationModel';
import io from 'socket.io-client';
import { message } from 'antd';

// Connect to Socket.IO on the backend (port 3000)
let socket

const NewRequest = () => {
    const [request, setRequests] = useState([]);
    const [dissertations, setDissertations] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedDissertation, setSelectedDissertation] = useState(null);
    const [isModalOpen, setModalOpen] = useState(false);
    const { userId } = useAuth();
    const ENDPOINT = 'http://localhost:5000'

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`http://localhost:5000/requests/${userId}`);
                const fetchedRequests = response.data.filter(request => request.acceptance === 0) || [];
                setRequests(fetchedRequests);

                const dissertationPromises = fetchedRequests.map(async (req) => {
                    try {
                        const dissertationResponse = await axios.get(`http://localhost:5000/${req.studentId}/dissertation`);
                        return { studentId: req.studentId, data: dissertationResponse.data };
                    } catch (error) {
                        if (error.response && error.response.status === 404) {
                            console.log(`Dissertation not found for studentId: ${req.studentId}`);
                            return { studentId: req.studentId, data: [] };
                        } else {
                            console.error(`Error fetching dissertation for studentId: ${req.studentId}`, error);
                            return { studentId: req.studentId, data: [] };
                        }
                    }
                });

                const dissertationResults = await Promise.all(dissertationPromises);
                const dissertationData = dissertationResults.reduce((acc, result) => {
                    acc[result.studentId] = result.data || [];
                    return acc;
                }, {});

                setDissertations(dissertationData);
            } catch (error) {
                console.error("Error fetching requests: ", error);
            }
            setLoading(false);
        };
        fetchData();
    }, [userId]);

    const handleDecision = async (studentId, guideId, decision) => {
        try {
            const response = await axios.put(`http://localhost:5000/requests/${studentId}/${guideId}/decision`, { decision });
            setRequests(request.filter(req => req.studentId !== studentId));
            if (response.status === 200) {
                const guideRes = await axios.get(`http://localhost:5000/${guideId}`)
                if (guideRes.status === 200) {
                    const { name } = guideRes.data[0]
                    const type = 'request decision'
                    const msg = `New update on request from ${name}.`
                    const link = `/${studentId}/studentdashboard/requestguidepage`
                    const receiver = studentId
                    socket.emit("notify", {
                        userId: guideId,
                        data: { msg, type, link, receiver },
                    });
                }
            }

        } catch (error) {
            console.error("Error updating decision", error);
        }
    };

    const openModal = (dissertation) => {
        setSelectedDissertation(dissertation);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setSelectedDissertation(null);
    };

    useEffect(() => {
        socket = io(ENDPOINT);
        return () => {
            socket.disconnect();
        };
    }, [userId]);

    return (
        <div className='common-pg-contents'>
            <div className='new_request'>
                <h2>New Student Requests</h2>
                {loading ? (
                    <p>Loading...</p>
                ) : request.length === 0 ? (
                    <p>No request found</p>
                ) : (
                    <div className="new_request_container">
                        {request.map((req) => (
                            <div key={req.studentId} className="new_request_card">
                                {Array.isArray(dissertations[req.studentId]) && dissertations[req.studentId].length > 0 ? (
                                    <div className="new_request_user-details">
                                        <h2>Student Name: {dissertations[req.studentId][0]?.sname}</h2>
                                        <p>Student Id: {dissertations[req.studentId][0]?.studentId}</p>
                                        <p>Topic: {dissertations[req.studentId][0]?.topic}</p>
                                        <p>Details:
                                            <button onClick={() => openModal({
                                                name: dissertations[req.studentId][0]?.topic,
                                                description: dissertations[req.studentId][0]?.description
                                            })} className='file-button'>
                                                Open file
                                            </button>
                                        </p>
                                    </div>
                                ) : (
                                    <p>No dissertation data found for this student.</p>
                                )}

                                <div className="new_request-request-actions">
                                    <button onClick={() => handleDecision(req.studentId, userId, 1)} className="button button-primary">Accept</button>
                                    <button onClick={() => handleDecision(req.studentId, userId, 2)} className="button button-secondary">Decline</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <DissertationModal
                isOpen={isModalOpen}
                onClose={closeModal}
                dissertation={selectedDissertation}
            />
        </div>
    );
};

export default NewRequest;
