// SuccessfulPayment.js
import React from 'react';
import { IoIosArrowBack, IoIosCheckmarkCircle } from 'react-icons/io';
import { useNavigate } from 'react-router-dom';
import {useAuth} from '../../AuthContext'
// import { useHistory } from 'react-router-dom';

const SuccessfulPayment = () => {
  const navigate = useNavigate()
  const {userId} = useAuth()
  const handleBack = () => {
    console.log('hi')
    navigate(`/${userId}/studentdashboard/reserve`)
  }

  return (
    <div className='common-pg-contents' style={styles.container}>
      <div className="back-arrow-div" >
        <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span>
      </div>

      <IoIosCheckmarkCircle style={styles.tick_mark} />
      <h1 style={styles.success}>Payment Successful!</h1>
      <p>Your payment was processed successfully.</p>
      <p>Thank you for your purchase!</p>

    </div>
  );
};

const styles = {
  container: {
    textAlign: 'center',
    padding: '50px',
  },
  success: {
    color: 'green',
  },
  button: {
    padding: '10px 20px',
    marginTop: '20px',
    cursor: 'pointer',
  },
  tick_mark: {
    width: '5rem',
    color: 'green',
    height: '5rem'
  }
};

export default SuccessfulPayment;