import React, {useState, useEffect} from 'react';
import './GuideDashboard.css';
import { ProgressBar } from 'react-bootstrap';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import { useAuth } from '../../../AuthContext';
import  axios  from 'axios';

const GuideDashboard = () => {
  
    const students = [
        { name: "Student 1", progress: 80 },
        { name: "Student 2", progress: 60 },
        { name: "Student 3", progress: 90 },
        { name: "Student 4", progress: 50 },
        { name: "Student 5", progress: 70 },
    ];
    const [student,setStudent]=useState()
    const [image, setImage] = useState()
    const { userId  }= useAuth();

    useEffect(() => {
        const fetchData = async () => {
          // setLoading(true)
          try {
            const response = await axios.get(`http://localhost:5000/${userId}`)
            setImage(response.data[0].image)

            const student=await axios.get(`http://localhost:5000/guideId/${userId}/dissertations`)
            console.log(student.data);
            setStudent(student.data)

          } catch (error) {
            console.log(error)
          }
          // setLoading(false);
        };
        fetchData();
      }, []);
      const totalStudent=student.length ;
      const workingStudentsCount = student.filter(student => student.status != 'Completed').length ;
      
     const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });
      
      const img = cld
        .image(`${image}`)
        .format('auto') 
        .quality('auto')
        .resize(auto().gravity(autoGravity()).width(500).height(500)); 

    const totalStudents = students.length;
    const completedStudents = students.filter(student => student.progress === 100).length;
    const workingStudents = totalStudents - completedStudents;

    return (
      <div className='common-pg-contents'>
        <div className="Guide_Dashboard">
            <h2>Guide Dashboard</h2>
            <div className="profile_guide">
            <div className="img_guide">
              {/* <img src="https://tse4.mm.bing.net/th?id=OIP.mKLX1KVGstNfbArqJQLh9gHaHa&pid=Api&P=0&h=180" alt="" /> */}
              <AdvancedImage cldImg={img}/>
            </div>
            <div className="name_guide"><h3>{userId}</h3></div>
          </div>

            <div className="Guide_Dashboard_overview">
                <div className="Guide_Dashboard_item">
                    <h3>Total Students mentored</h3>
                    <p>{totalStudent}</p>
                </div>
                <div className="Guide_Dashboard_item">
                    <h3>Currently Working Students</h3>
                    <p>{workingStudentsCount}</p>
                </div>
                {/*<div className="Guide_Dashboard_item">
                    <h3>Completed Students</h3>
                    <p>{completedStudents}</p>
                </div>*/}
            </div>

            <div className="Guide_Dashboard_progress_section">
                <h2>Student Progress</h2>
                {students.map((student, index) => (
                    <div key={index} className="Guide_Dashboard_student_progress">
                        <h4>{student.name}</h4>
                        <ProgressBar now={student.progress} label={`${student.progress}%`} />
                    </div>
                ))}
            </div>
        </div>
        </div>
    );
};

export default GuideDashboard;
