// SuccessfulPayment.js
import React from 'react';
import { IoIosCheckmarkCircle } from 'react-icons/io';
// import { useHistory } from 'react-router-dom';

const SuccessfulPayment = () => {

  return (
    <div className='common-pg-contents' style={styles.container}>
      <IoIosCheckmarkCircle style={styles.tick_mark}/>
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
 tick_mark:{
    width: '5rem',
    color: 'green',
    height: '5rem'
  }
};

export default SuccessfulPayment;