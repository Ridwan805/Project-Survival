import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home_Page from "./Home_Page/App";
import Log_In from "./Log_In/Log_In";
import Sign_Up from "./Sign_Up/Sign_Up";
import AdminDashboard from "./Admin_Dashboard/AdminDashboard";
import ActivityPage from "./Admin_Dashboard/ActivityPage";
import ServicesPage from "./Admin_Dashboard/ServicesPage";
import ApprovalsPage from "./Admin_Dashboard/ApprovalsPage";
import EnterprisePage from "./Admin_Dashboard/EnterprisePage";

function Global_App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home_Page />} />
        <Route path="/login" element={<Log_In />} />
        <Route path="/signup" element={<Sign_Up />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/activity" element={<ActivityPage />} />
        <Route path="/admin/services" element={<ServicesPage />} />
        <Route path="/admin/approvals/:companyId?/:step?" element={<ApprovalsPage />} />
        <Route path="/admin/enterprise" element={<EnterprisePage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default Global_App;