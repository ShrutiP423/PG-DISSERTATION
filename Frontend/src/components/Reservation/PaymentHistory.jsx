import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';

const PaymentHistory = () => {
    const [paymentHistory, setPaymentHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { pi } = useParams();

    useEffect(() => {
        const fetchPaymentHistory = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/payment-history/${pi}`);
                const chargeDetail = response.data.chargeDetails; // Get the charge detail object
                // Check if chargeDetail is an object and convert it to an array
                setPaymentHistory(chargeDetail ? [chargeDetail] : []); // Wrap chargeDetail in an array
                console.log(chargeDetail); // Log the charge detail
                setLoading(false);
            } catch (err) {
                console.error('Error fetching payment history:', err);
                setError('Failed to load payment history');
                setLoading(false);
            }
        };

        fetchPaymentHistory();
    }, [pi]);

    if (loading) return <p>Loading payment history...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div className='common-pg-contents'>
            <h5>Payment History for Payment Intent</h5>
            <h5> {pi}</h5>
            {paymentHistory.length > 0 ? (
                <table className='tool-table'>
                    <thead>
                        <tr>
                            <th>Charge ID</th>
                            <th>Amount</th>
                            <th>Currency</th>
                            <th>Status</th>
                            <th>Receipt URL</th>
                            <th>Created</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paymentHistory.map((charge, index) => (
                            <tr key={index}>
                                <td>{charge.chargeId}</td>
                                <td>{charge.amount / 100} {charge.currency.toUpperCase()}</td>
                                <td>{charge.currency}</td>
                                <td>{charge.status}</td>
                                <td>
                                    <a href={charge.receiptUrl} target="_blank" rel="noopener noreferrer">
                                        View Receipt
                                    </a>
                                </td>
                                <td>{charge.created}</td> {/* Adjust this if needed */}
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p>No charges found.</p>
            )}
        </div>
    );
};

export default PaymentHistory;
