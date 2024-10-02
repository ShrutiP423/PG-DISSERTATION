import React, { useEffect, useState } from 'react';
import ZoomMtgEmbedded from '@zoom/meetingsdk/embedded';
import axios from 'axios';
import {useParams} from 'react-router-dom'

export default function Zoom() {
  const [zakToken, setZakToken] = useState('');
    const {meetingNumber} = useParams();

  const client = ZoomMtgEmbedded.createClient();
  const sdkKey = '74gLVTt5QxmqKv7iIFoaIA';
  // const meetingNumber = '83801939410';
  const passWord = '';
  const role = 0; // Host

  useEffect(() => {
    fetchZakToken();
  }, []);

  const fetchZakToken = async () => {
    try {
      const response = await axios.get('http://localhost:5000/getZak/token');
      setZakToken(response.data.token); // Store the ZAK token in state
      getSignature(); // Fetch the signature after getting ZAK token
    } catch (error) {
      console.error('Error fetching ZAK token:', error);
    }
  };

  const getSignature = async () => {
    try {
      const response = await axios.get('http://localhost:5000/getSignature/token', {
        meetingNumber: meetingNumber,
        role: role
      });
      const signature = response.data.signature;
      startMeeting(signature);
    } catch (error) {
      console.error('Error fetching signature:', error);
    }
  };

  const startMeeting = (signature) => {
    let meetingSDKElement = document.getElementById('meetingSDKElement');
console.log(meetingNumber)
    client.init({
      zoomAppRoot: meetingSDKElement,
      language: 'en-US',
      patchJsMedia: true,
      leaveOnPageUnload: true
    }).then(() => {
      client.join({
        sdkKey: sdkKey,
        signature: signature,
        meetingNumber: meetingNumber,
        password: passWord,
        userName: 'React',
        userEmail: '',
        zak: zakToken // Use the fetched ZAK token
      }).then(() => {
        console.log('Joined meeting successfully');
      }).catch((error) => {
        console.error('Error joining meeting:', error);
      });
    }).catch((error) => {
      console.error('Error initializing Zoom SDK:', error);
    });
  };

  return (
    <div className="common-pg-contents">
      <main>
        <h1>Zoom Meeting SDK Sample React</h1>
        <div id="meetingSDKElement">
          {/* Zoom Meeting SDK Component View Rendered Here */}
        </div>
        <button onClick={fetchZakToken}>Join Meeting</button>
      </main>
    </div>
  );
}
