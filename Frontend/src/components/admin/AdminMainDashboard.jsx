import React, { useEffect, useState } from 'react'
import { Routes, Route, useParams } from 'react-router-dom';
import AdminDashboard from './AdminDashboard'
import ToolsTable from './ToolsTable';
import AddTools from './AddTools'
import AddedTemplates from './AddedTemplates'
import TemplateForm from '../Template/TemplateForm'
import DepartmentForm from '../Forms/DepartmentForm';
import Sidebar from '../Layout/Sidebar/Sidebar';
import { adminsidebardata } from '../Layout/Sidebar/sidebardata';
import Document from '../Template/Document';
import { useAuth } from '../../AuthContext';
import AddedDepartments from './AddedDepartments';
import AddDepartments from './AddDepartments';
import EditTools from './UpdateTools'

const MainGuideDashboard = () => {

    const [guides, setGuides] = useState(null);
    const [image, setImage] = useState()
    const { guideId, userId } = useParams();
    const { authenticated, useremail } = useAuth();

    return (
        <div>
            <div className='d-flex'>
                {/* <SidebarOm sidebarData={GuideSidebar} /> */}
                {/* <SidebarG/> */}
                <Sidebar sidebarData={adminsidebardata} />

                <div>
                    <Routes>
                        <Route path="/" element={<AdminDashboard />} />
                        <Route path={`alltools/*`} >
                            <Route path='' element={<ToolsTable />} />
                            <Route path={`addtools`} element={<AddTools />} />
                            <Route path={`edittool/:toolId`} element={<EditTools />} />
                        </Route>

                        <Route path={`addedTemplates/*`}  >
                            <Route path='' element={<AddedTemplates />} />
                            <Route path={`templates/add`} element={<TemplateForm />} />
                            <Route path="document/:templateId" element={<Document />} ></Route>
                        </Route>

                        <Route path={`departments/*`} >
                            <Route path='' element={<AddedDepartments />}></Route>
                            <Route path={`add`} element={<AddDepartments />} />
                        </Route>



                    </Routes>
                </div>
            </div>
        </div>
    )
}

export default MainGuideDashboard;
