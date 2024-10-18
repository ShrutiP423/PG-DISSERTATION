import React, { useEffect, useState, useRef } from 'react';
import {useReactToPrint} from 'react-to-print';
import axios from 'axios';
import { useAuth } from '../../../../AuthContext';
import './marksheet.css';
import { Cloudinary } from '@cloudinary/url-gen';
import { auto } from '@cloudinary/url-gen/actions/resize';
import { AdvancedImage } from '@cloudinary/react';
import { ClipLoader } from 'react-spinners';
import { IoIosArrowBack } from 'react-icons/io';

const Marksheet = () => {
    const { userId } = useAuth();
    const [marks, setMarks] = useState([]);
    const [student, setStudent] = useState([]);
    const [department, setDepartment] = useState([]);
    const [totalCredits, setTotalCredits] = useState(0);
    const [publish, setPublish] = useState({});
    const [grandTotal, setGrandTotal] = useState(0);
const [loading, setLoading] = useState(true)
    const marksheetRef = useRef(null); // Ref to marksheet container

    const cld = new Cloudinary({ cloud: { cloudName: 'dc9vb6msz' } });

    useEffect(() => {
        fetchMarks();
        fetchPublish();
    }, []);

    const fetchMarks = async () => {
        try {
            const studentRes = await axios.get(`http://localhost:5000/${userId}/student`);
            const studentData = studentRes.data[0];
            setStudent(studentData);

            const collegeId = studentData.collegeId;
            const departmentId = studentData.departmentId;

            const departmentRes = await axios.get(`http://localhost:5000/${collegeId}/departments/${departmentId}`);
            const departmentData = departmentRes.data[0];
            setDepartment(departmentData);

            const markRes = await axios.get(`http://localhost:5000/${userId}/get/marks`);
            const markData = markRes.data;

            setMarks((prevMarks) => {
                if (JSON.stringify(prevMarks) !== JSON.stringify(markData)) {
                    return markData;
                }
                return prevMarks;
            });

            // Calculate totalCredits and grandTotal
            let totalCredits = 0;
            let grandTotal = 0;

            markData.forEach((credit) => {
                totalCredits += parseFloat(credit.credits) || 0;
                grandTotal += parseFloat(credit.maxCredits) || 0;
            });

            setGrandTotal(grandTotal);
            setTotalCredits(totalCredits);

            console.log(`Total Credits: ${totalCredits.toFixed(2)}, Grand Total: ${grandTotal.toFixed(2)}`);
        } catch (error) {
            console.error("Error occurred:", error);
        }
        setLoading(false)
    };

    const fetchPublish = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/${userId}/publish`);
            setPublish(response.data);
        } catch (error) {
            console.error('Error fetching publish data:', error);
        }
    };



    // Function to handle print
    const handlePrint = useReactToPrint({     onBeforeGetContent: () => {
            console.log("Preparing content for print...");
        },
        contentRef: () => marksheetRef.current, // Correctly pointing to the element to print
        documentTitle: `${student.name}_Marksheet`, // Set the document title for the PDF
   
        onAfterPrint: () => {
            console.log("Printing completed!");
        },
    });

    const handleBack = ()=>{
        window.history.back()
    }

    return (
        <div className="common-pg-contents">
             <div className="back-arrow-div">
        <span onClick={handleBack} className='back-arrow-span'><IoIosArrowBack className="back-arrow" />Back</span>
      </div>

      {loading ? (
        <div className="loader-container">
          <ClipLoader color='var(--secondary-color-1)' loading={loading} size={50} className='loader' />
          <p>Loading...</p>
        </div>
      ) : (<>
            {publish.publish === 1 ? (
                <>
                    <div className="marksheet" ref={marksheetRef} >
                        <div>{student.collegeId}</div>
                        <div className="marksheet-student-info">
                            <div className="marksheet-details">
                                <p><strong>Name:</strong> {student.name}</p>
                                <p><strong>PRN:</strong> {student.prn}</p>
                                <p><strong>Department:</strong> {department.departmentName}</p>
                            </div>
                            <div className="marksheet-photo-container">
                                <AdvancedImage cldImg={cld.image(`${student.image}`).resize(auto().width(150).height(150))} />
                            </div>
                        </div>

                        <div className="marksheet-table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Task Name</th>
                                        <th>Credits Achieved</th>
                                        <th>Total Credits</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {marks.map((task, index) => (
                                        <tr key={index}>
                                            <td>{task.taskName}</td>
                                            <td>{task.credits}</td>
                                            <td>{task.maxCredits}</td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colSpan="2"><strong>Total Credits Achieved</strong></td>
                                        <td>{totalCredits}</td>
                                    </tr>
                                    <tr>
                                        <td colSpan="2"><strong>Grand Total</strong></td>
                                        <td>{grandTotal}</td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>

                        <div className="marksheet-sign">
                            <p><strong>HOD Signature</strong></p>
                        </div>

                    </div>
                    {/* Print button */}
                    <button onClick={handlePrint}>Download Marksheet as PDF</button>
                </>
            ) : (
                <div>Marksheet not available! Get all tasks approved for the marksheet.</div>
            )}

      </>)}

        </div>
    );
};

export default Marksheet;
