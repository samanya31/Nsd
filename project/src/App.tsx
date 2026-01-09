import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ApplicationProvider } from './context/ApplicationContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';
import Login from './pages/Login';
import SetupPassword from './pages/SetupPassword';
import PersonalDetails from './pages/PersonalDetails';
import AcademicDetails from './pages/AcademicDetails';
import ReviewDetails from './pages/ReviewDetails';
import UploadDocuments from './pages/UploadDocuments';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route
            path="/setup-password"
            element={
              <ProtectedRoute>
                <SetupPassword />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <ApplicationProvider>
                  <DashboardLayout>
                    <Navigate to="/dashboard/personal-details" replace />
                  </DashboardLayout>
                </ApplicationProvider>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/personal-details"
            element={
              <ProtectedRoute>
                <ApplicationProvider>
                  <DashboardLayout>
                    <PersonalDetails />
                  </DashboardLayout>
                </ApplicationProvider>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/academic-details"
            element={
              <ProtectedRoute>
                <ApplicationProvider>
                  <DashboardLayout>
                    <AcademicDetails />
                  </DashboardLayout>
                </ApplicationProvider>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/review-details"
            element={
              <ProtectedRoute>
                <ApplicationProvider>
                  <DashboardLayout>
                    <ReviewDetails />
                  </DashboardLayout>
                </ApplicationProvider>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/upload-documents"
            element={
              <ProtectedRoute>
                <ApplicationProvider>
                  <DashboardLayout>
                    <UploadDocuments />
                  </DashboardLayout>
                </ApplicationProvider>
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
