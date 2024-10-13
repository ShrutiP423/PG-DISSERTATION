import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './ReserveTools.css';
import { useAuth } from '../../AuthContext';

const ReserveTools = () => {
    const [reservation, setReservation] = useState([]);
    const [tools, settools] = useState({});
    const [loading, setLoading] = useState(true);
    const { userId } = useAuth()

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`http://localhost:5000/${userId}/reservations`);
                const reservationData = response.data
                setReservation(reservationData);
                console.log(response.data)
                console.log("reservations", reservation);

                const toolPromises = reservation.map(async (reservation) => {
                    try {
                        const toolResponse = await axios.get(`http://localhost:5000/${userId}/reservation/${reservation.toolId}`);
                        console.log("rese.toolId", reservation.toolId);
                        console.log("tool", toolResponse.data);
                        return { toolId: reservation.toolId, data: toolResponse.data };
                    } catch (error) {
                        if (error.response && error.response.status === 404) {
                            console.log(`Student not found for toolId: ${reservation.toolId}`);
                            return { toolId: reservation.toolId, data: [] };
                        } else {
                            console.error(`Error fetching student for toolId: ${reservation.toolId}`, error);
                            return { toolId: reservation.toolId, data: [] };
                        }
                    }
                });

                const toolResults = await Promise.all(toolPromises);
                const toolData = toolResults.reduce((acc, result) => {
                    acc[result.toolId] = result.data || [];
                    return acc;
                }, {});

                settools(toolData);
                console.log("tools", tools);
            } catch (error) {
                console.error("Error fetching reservation: ", error);
            }
            setLoading(false);
        };
        fetchData();
    }, []);



    return (
        <div className="reserve-items-container">
            <h2 className="reserve-items-title">Reserved Tools</h2>
            <div className="tools-list">
                {reservation.map((reservation) => (
                    <div key={reservation.toolId} className="tool-item">
                        {Array.isArray(tools[reservation.toolId]) && tools[reservation.toolId].length > 0 ? (
                            <div>
                                {tools[reservation.toolId].map((tools, index) => (
                                    <div key={index}>
                                        <div>
                                            <h5>{tools.toolName}</h5>
                                            <p>Location: {tools.location}</p>
                                            <p>Quantity reserved: {reservation.reservedQuantity}</p>
                                            <p>Return Date: {reservation.returnDate}</p>
                                        </div>
                                    </div>
                                ))}
                                <div>
                                    <button className="reserve-button" onClick={()=>handleReturn}>Return</button>
                                </div>
                            </div>

                        ) : (
                            <p>No Tools reserved!</p>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ReserveTools;
