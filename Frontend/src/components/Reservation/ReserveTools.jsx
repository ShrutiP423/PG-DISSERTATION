import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './ReserveTools.css';
import { useAuth } from '../../AuthContext';
import { message } from 'antd'
import { IoIosArrowBack } from 'react-icons/io';
import { ClipLoader } from 'react-spinners';

const ReserveTools = () => {
    const [reservation, setReservation] = useState([]);
    const [tools, setTools] = useState({});
    const [timeSlot, setTimeSlot] = useState({});
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate()
    const { userId } = useAuth();

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const response = await axios.get(`http://localhost:5000/${userId}/reservations`);
                const reservationData = response.data;
                setReservation(reservationData);
                console.log("reservations", reservationData);

                // Fetching timeslots for reservations
                const timeSlotPromises = reservationData.map(async (reservation) => {
                    try {
                        const timeslotRes = await axios.get(`http://localhost:5000/${reservation.reservationId}/reservationTimes`);
                        console.log('time:', timeslotRes.data);
                        return { reservationId: reservation.reservationId, data: timeslotRes.data };
                    } catch (error) {
                        if (error.response && error.response.status === 404) {
                            console.log(`Timeslot not found for reservationId: ${reservation.reservationId}`);
                            return { reservationId: reservation.reservationId, data: [] };
                        } else {
                            console.error(`Error fetching timeslot for reservationId: ${reservation.reservationId}`, error);
                            return { reservationId: reservation.reservationId, data: [] };
                        }
                    }
                });

                // Fetching tools for reservations
                const toolPromises = reservationData.map(async (reservation) => {
                    try {
                        const toolResponse = await axios.get(`http://localhost:5000/${userId}/reservation/${reservation.toolId}`);
                        // console.log("rese.toolId", reservation.toolId);
                        // console.log("tool", toolResponse.data);
                        return { toolId: reservation.toolId, data: toolResponse.data };
                    } catch (error) {
                        if (error.response && error.response.status === 404) {
                            console.log(`Tool not found for toolId: ${reservation.toolId}`);
                            return { toolId: reservation.toolId, data: [] };
                        } else {
                            console.error(`Error fetching tool for toolId: ${reservation.toolId}`, error);
                            return { toolId: reservation.toolId, data: [] };
                        }
                    }
                });

                const toolResults = await Promise.all(toolPromises);
                const toolData = toolResults.reduce((acc, result) => {
                    acc[result.toolId] = result.data || [];
                    return acc;
                }, {});
                setTools(toolData);
                // console.log("tools", toolData);

                const timeslotResults = await Promise.all(timeSlotPromises);
                const timeslotData = timeslotResults.reduce((acc, result) => {
                    acc[result.reservationId] = result.data || [];
                    return acc;
                }, {});
                setTimeSlot(timeslotData);
                // console.log("timeSlot", timeslotData);
            } catch (error) {
                console.error("Error fetching reservation: ", error);
            }
            setLoading(false);
        };
        fetchData();
    }, [userId]);

    const handleReturn = async (id, qty, reusability, toolId, status) => {
        // Handle the return of tools (implementation pending)
        const formData = {
            status: status,
            quantity: qty,
            reusability: reusability,
            toolId: toolId
        }
        try {
            const response = await axios.put(`http://localhost:5000/${userId}/reservations/${id}/editStatus`, formData)
            if (response.status === 200) {
                message.success({content: 'Update successful', duration: 3})
            }

        } catch (error) {
            console.log(error)
            message.error({
                content: "Error updating reservation status to returned",
                duration: 3
            });
        }
    };

    // const handleCancel = async ()=>{
    //     const formData = {
    //         status: 'Cancelled'
    //     }
    //     try {
    //         const response = await axios.put(`http://localhost:5000/${userId}/reservations/${reservationId}/editStatus`, formData)
    //         if (response.status === 200){
    //             message.success('Update successful')
    //         }

    //     } catch (error) {
    //         message.error("Error updating reservation status to cancelled", error);
    //     }
    // }

    const handleInvoice = async (value) => {
        try {
            const response = await axios.get(`http://localhost:5000/payment-history/${value}`);
            const invoice = response.data.invoice;
            window.open(invoice, '_blank')
        } catch (error) {
            console.error("Error fetching reservation: ", error);
        }
    }

    const formatDate = (dateString) => {
        const date = new Date(dateString);

        const day = String(date.getDate()).padStart(2, '0'); // Get day and pad with zero if necessary
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Get month and pad with zero
        const year = date.getFullYear(); // Get full year

        const hours = String(date.getHours()).padStart(2, '0'); // Get hours and pad with zero
        const minutes = String(date.getMinutes()).padStart(2, '0'); // Get minutes and pad with zero

        return `${day}/${month}/${year} ${hours}:${minutes}`;
    };

    const handleBack = () => {
        window.history.back();
    };


    return (
        <div className="common-pg-contents">
            {loading ? (<>
                <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} className='loader' />
                <p>Loading...</p>
            </>) : (
                <>
                    <div className='reserve-view-tools'>
                        <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span>
                        <h2 className="reserve-items-title">Reserved Tools</h2>
                        <Link to='showTools'><button className="add-tool-button">View Tools</button></Link>
                    </div>

                    <div className="tools-list">
                        {reservation.length > 0 ? (
                            <table className="tool-table">
                                <thead>
                                    <tr>
                                        <th>Tool Name</th>
                                        <th>Location</th>
                                        <th>Quantity Reserved</th>
                                        <th>Status</th>
                                        <th>Reserved Time Slots</th>
                                        <th>Payment history</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reservation.map((reservation) => (
                                        <tr key={reservation.toolId}>
                                            {/* Tools Information */}
                                            {Array.isArray(tools[reservation.toolId]) ? (
                                                <>
                                                    <td>
                                                        {tools[reservation.toolId].map((tool, index) => (
                                                            <div key={index}>
                                                                <h6>{tool.toolName}</h6>
                                                            </div>
                                                        ))}
                                                    </td>
                                                    {tools[reservation.toolId].map((tool, index) => (<> <td>

                                                        <div key={index}>
                                                            {tool.location}
                                                        </div>

                                                    </td>
                                                        <td>{reservation.reservedQuantity}</td>
                                                        <td>
                                                            {/* Add return date if available */}
                                                            {/* Placeholder for now */}
                                                            {reservation.status}
                                                        </td>

                                                        {/* Timeslot Information */}
                                                        <td>
                                                            {Array.isArray(timeSlot[reservation.reservationId]) && timeSlot[reservation.reservationId].length > 0 ? (
                                                                <ul>
                                                                    {timeSlot[reservation.reservationId].map((slot, index) => (
                                                                        <li key={index}>{formatDate(slot.reservationDate)} to {formatDate(slot.returnDate)}</li>
                                                                    ))}
                                                                </ul>
                                                            ) : (
                                                                <p>No Timeslots available!</p>
                                                            )}
                                                        </td>
                                                        <td><span onClick={() => handleInvoice(reservation.transactionId)} className='payment-invoice'>  {reservation.transactionId ? reservation.transactionId.slice(0, 20) : 'N/A'}...</span></td>
                                                        <td>
                                                            {reservation.status === 'Returned' || reservation.status === 'Cancelled' ? (
                                                                reservation.status
                                                            ) : (
                                                                <>
                                                                    {tool.reusability === 1 ? (
                                                                        <>
                                                                            <button
                                                                                className="reserve-button"
                                                                                onClick={() => handleReturn(reservation.reservationId, reservation.reservedQuantity, tool.reusability, reservation.toolId, 'Returned')}>
                                                                                Return
                                                                            </button>
                                                                            <button
                                                                                className="reserve-button"
                                                                                onClick={() => handleReturn(reservation.reservationId, reservation.reservedQuantity, tool.reusability, reservation.toolId, 'Cancelled')}>
                                                                                Cancel
                                                                            </button>
                                                                        </>
                                                                    ) : (
                                                                        <button
                                                                            className="reserve-button"
                                                                            onClick={() => handleReturn(reservation.reservationId, reservation.reservedQuantity, tool.reusability, reservation.toolId, 'Cancelled')}>
                                                                            Cancel
                                                                        </button>
                                                                    )}
                                                                </>
                                                            )}
                                                        </td>

                                                    </>))}
                                                </>
                                            ) : (
                                                <td colSpan="6">
                                                    <p>No Tools reserved!</p>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p>No reservations found!</p>
                        )}
                    </div>
                </>
            )}


        </div>
    );
};

export default ReserveTools;
