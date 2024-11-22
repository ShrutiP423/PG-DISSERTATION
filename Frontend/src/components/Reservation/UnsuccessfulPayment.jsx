// UnsuccessfulPayment.js
import React from 'react';
import { IoIosArrowBack, IoIosClose, IoIosCloseCircle } from 'react-icons/io';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';


const UnsuccessfulPayment = () => {
  const navigate = useNavigate()
  const {userId} = useAuth()
  const handleBack = () => {
    navigate(`/${userId}/studentdashboard/reserve`)
  }
  return (
    <div className='common-pg-contents' style={styles.container}>
      <div className="back-arrow-div" >
        <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span></div>

      <IoIosCloseCircle style={styles.tick_mark} />
      <h1 style={styles.error}>Payment Unsuccessful!</h1>
      <p>Your payment could not be processed.</p>
      <p>Please try again or contact support if the issue persists.</p>
      {/* <button onClick={() => history.push('/')} style={styles.button}>Go to Homepage</button> */}
    </div>
  );
};

const styles = {
  container: {
    textAlign: 'center',
    padding: '50px',
  },
  error: {
    color: 'red',
  },
  button: {
    padding: '10px 20px',
    marginTop: '20px',
    cursor: 'pointer',
  },
  tick_mark: {
    width: '5rem',
    color: 'red',
    height: '5rem'
  }
};

export default UnsuccessfulPayment;
