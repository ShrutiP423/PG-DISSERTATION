import React, { useEffect, useState } from 'react';
import './OngoingGuideDissertation.css';
import axios from 'axios';
import { Link , Routes, Route} from 'react-router-dom';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { autoGravity } from '@cloudinary/url-gen/qualifiers/gravity';
import { AdvancedImage } from '@cloudinary/react';
import { useAuth } from '../../../AuthContext';
import AllotTask from '../AllotTask/AllotTask';
import AllotedTasks from '../AllotTask/AllotedTasks';
import UpdateAllotedTask from '../AllotTask/UpdateAllotedTask';

const OngoingGuideDissertation = () => {
   const [dissertation, setDissertations] = useState([]);
   const [students, setStudents] = useState({});
   const [loading, setLoading] = useState(true);
   const { userId } = useAuth();
   const [image, setImage] = useState();

   useEffect(() => {
      const fetchData = async () => {
         setLoading(true);
         try {
            const response = await axios.get(`http://localhost:5000/dissertation/guideId/${userId}`);
            const fetchedDissertations = response.data.filter(dissertation => (dissertation.status).toUpperCase() !== 'COMPLETED') || [];
            setDissertations(fetchedDissertations);
            console.log("Dissertations", dissertation);

            const studentPromises = fetchedDissertations.map(async (dissertation) => {
               try {
                  const studentResponse = await axios.get(`http://localhost:5000/${dissertation.studentId}/student`);
                  console.log("Diss.stuId", dissertation.studentId);
                  console.log("student", studentResponse.data);

                  const studentData = studentResponse.data[0];
                  const imageId = studentData?.image || '';

                  return { studentId: dissertation.studentId, data: studentResponse.data, image: imageId };
               } catch (error) {
                  if (error.response && error.response.status === 404) {
                     console.log(`Student not found for studentId: ${dissertation.studentId}`);
                     return { studentId: dissertation.studentId, data: [] };
                  } else {
                     console.error(`Error fetching student for studentId: ${dissertation.studentId}`, error);
                     return { studentId: dissertation.studentId, data: [] };
                  }
               }
            });

            const studentResults = await Promise.all(studentPromises);
            const studentData = studentResults.reduce((acc, result) => {
               acc[result.studentId] = result.data || [];
               return acc;

            }, {});

            console.log(studentData[0])
            setStudents(studentData);
            // console.log("students", students);
         } catch (error) {
            console.error("Error fetching dissertation: ", error);
         }
         setLoading(false);
      };
      fetchData();
   }, []);



   const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

   const img = cld
      .image(`${image}`)
      .format('auto')
      .quality('auto')
      .resize(auto().gravity(autoGravity()).width(500).height(500));

   // const {mailid} = useParams();
   // console.log("MAIL RECEIVED HERE : ",mailid);

   /* useEffect(()=>{
        const fetchData=async()=>{
            setLoading(true)
            try {
                // const response=await axios.get(`http://localhost:8080/api/auth/guide/guideEmail/${useremail}`)
                // setGuides(response.data);

                const mail = await axios.get(`http://localhost:8080/api/auth/guide/getidbymail/${useremail}`);
                console.log("MAIL TO ID : ",mail.data);

                const response = await axios.get(`http://localhost:8080/api/auth/dissertations/getmyguidedissertation/${mail.data}`)
                console.log("RESPONSE : ",response.data);

                const fresp = response.data;
                

                if(response.data !== "No Record Available Currently")
                {
                    const dissertationsData = fresp.map(async dissertation => {
                        const stdid = dissertation.studentId;
                        console.log("Dissertation se id  : ",stdid);
                        const studentResponse = await axios.get(`http://localhost:8080/api/auth/student/givenamebranch/${stdid}`);
                        const studentData = studentResponse.data;
                        return {
                            dissertationName: dissertation.dissertationName,
                            studentName: studentData.name,
                            studentBranch: studentData.branch,
                            studentId : stdid,
                            email : useremail
                        };
                    });

                    const resolvedDissertationsData = await Promise.all(dissertationsData);
                    setDissertations(resolvedDissertationsData);
                }

            } catch (error) {
                console.log(error)
            }
            setLoading(false);
        };
        fetchData();
    },[useremail]);


    const students = [
        { name: 'Student 1', thesis: 'Thesis Topic 1',email:'stu1@gmail.com',img:'https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' },
        { name: 'Student 2', thesis: 'Thesis Topic 2',email:'stu2@gmail.com',img:'https://offertabs.s3.amazonaws.com/offer/qy9s4z/large/810_1920_6095afa41d80b-SeniorPic.JPG' },
        { name: 'Student 3', thesis: 'Thesis Topic 3',email:'stu3@gmail.com',img:'https://purepng.com/public/uploads/large/purepng.com-female-studentstudenteducationalinstitutionstudentsuniversity-studentschoolfemale-student-142152692239821ad6.png' },
        { name: 'Student 1', thesis: 'Thesis Topic 1',email:'stu1@gmail.com',img:'https://thumbs.dreamstime.com/b/portrait-female-student-standing-college-building-portrait-female-student-standing-college-building-104866088.jpg' },
        { name: 'Student 2', thesis: 'Thesis Topic 2',email:'stu2@gmail.com',img:'https://offertabs.s3.amazonaws.com/offer/qy9s4z/large/810_1920_6095afa41d80b-SeniorPic.JPG' },
        { name: 'Student 3', thesis: 'Thesis Topic 3',email:'stu3@gmail.com',img:'https://purepng.com/public/uploads/large/purepng.com-female-studentstudenteducationalinstitutionstudentsuniversity-studentschoolfemale-student-142152692239821ad6.png' },
       
    ];
*/
   return (

      <div className='common-pg-contents'>
        
         <div className="guide_ongoing">
            <h2>Ongoing Dissertations</h2>
            {loading ? (
               <p>Loading...</p> // Display loading message while fetching data
            ) : (
               dissertation.length === 0 ? (
                  <p>No ongoing student found</p>
               ) : (
                  <div className="guide_ongoing_container">
                     {dissertation.map((dissertation) => (
                        <div key={dissertation.studentId} className="guide_ongoing_card">
                           {Array.isArray(students[dissertation.studentId]) && students[dissertation.studentId].length > 0 ? (
                              <div>
                                 {students[dissertation.studentId].map((student, index) => (
                                    <div key={index}>
                                       <div className="guide_ongoing_img">
                                         <AdvancedImage cldImg={
                                          cld.image(`${student.image}`)
                                          .format('auto')
                                          .quality('auto')
                                          .resize(auto().gravity(autoGravity()).width(500).height(500))}/>
                                       </div>
                                       <div className="guide_ongoing_content">
                                          <div>
                                             <p><strong>Topic: </strong>{dissertation.topic}</p>
                                             <p><strong>Name:</strong> {student.name}</p>
                                             <p><strong>Branch: </strong>{student.degree}</p>
                                          </div>
                                          <Link to={`/${dissertation.studentId}/studentdashboard/studentguide`}><button>View More</button></Link>
                                          <Link to={`allottask/${dissertation.studentId}`}><button>Add Task</button></Link>
                                       </div>
                                    </div>
                                 ))}
                              </div>
                           ) : (
                              <p>No students data found for this ID.</p>
                           )}
                        </div>
                     ))}
                  </div>
               )
            )}
         </div></div>
   )
}

export default OngoingGuideDissertation;
