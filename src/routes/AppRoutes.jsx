import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, GuestRoute } from '../components/auth/ProtectedRoute';
import MainLayout from '../components/layout/MainLayout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import ContractsList from '../pages/contracts/ContractsList';
import CreateContract from '../pages/contracts/CreateContract';
import DraftContracts from '../pages/contracts/DraftContracts';
import PendingVerification from '../pages/contracts/PendingVerification';
import VerifiedContracts from '../pages/contracts/VerifiedContracts';
import ApprovedContracts from '../pages/contracts/ApprovedContracts';
import ArchivedContracts from '../pages/contracts/ArchivedContracts';
import ContractDetails from '../pages/contracts/ContractDetails';
import FinalApproval from '../pages/contracts/FinalApproval';
import ClientsList from '../pages/clients/ClientsList';
import AddendumList from '../pages/addendums/AddendumList';
import CreateAddendum from '../pages/addendums/CreateAddendum';
import AddendumDetails from '../pages/addendums/AddendumDetails';
import TemplatesList from '../pages/templates/TemplatesList';
import AuditLogs from '../pages/AuditLogs';
import Settings from '../pages/Settings';
import NotFound from '../pages/NotFound';
import ClientPortal from '../pages/portal/ClientPortal';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/client/portal/:token" element={<ClientPortal />} />

      <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />

        <Route path="contracts" element={<ContractsList />} />
        <Route path="contracts/create" element={<CreateContract />} />
        <Route path="contracts/draft" element={<DraftContracts />} />
        <Route path="contracts/pending-verification" element={<PendingVerification />} />
        <Route path="contracts/submitted" element={<Navigate to="/contracts/pending-verification" replace />} />
        <Route path="contracts/verified" element={<VerifiedContracts />} />
        <Route path="contracts/approved" element={<ApprovedContracts />} />
        <Route path="contracts/archived" element={<ArchivedContracts />} />
        <Route path="contracts/:id/approval" element={<FinalApproval />} />
        <Route path="contracts/:id" element={<ContractDetails />} />

        <Route path="clients" element={<ClientsList />} />
        <Route path="addendums" element={<AddendumList />} />
        <Route path="addendums/create" element={<CreateAddendum />} />
        <Route path="addendums/:id" element={<AddendumDetails />} />
        <Route path="templates" element={<TemplatesList />} />

        <Route path="audit-logs" element={<AuditLogs />} />
        <Route path="settings" element={<Settings />} />
        <Route path="not-found" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
