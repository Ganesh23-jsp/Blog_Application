import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import AdminRoute from "./components/AdminRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import ReaderModal from "./components/ReaderModal";
import { AuthProvider } from "./context/AuthContext";
import { FeedProvider } from "./context/FeedContext";
import { SavedProvider } from "./context/SavedContext";
import { ToastProvider } from "./context/ToastContext";
import AdminComments from "./admin/AdminComments";
import AdminLayout from "./admin/AdminLayout";
import AdminLogin from "./admin/AdminLogin";
import AdminOverview from "./admin/AdminOverview";
import AdminPosts from "./admin/AdminPosts";
import AdminUsers from "./admin/AdminUsers";
import Landing from "./landing/Landing";
import Explore from "./pages/Explore";
import Forgot from "./pages/Forgot";
import Home from "./pages/Home";
import Legal from "./pages/Legal";
import Login from "./pages/Login";
import MyBlogs from "./pages/MyBlogs";
import NewStory from "./pages/NewStory";
import Pulse from "./pages/Pulse";
import Register from "./pages/Register";
import Saved from "./pages/Saved";
import AccountLayout from "./pages/settings/AccountLayout";
import ChangePassword from "./pages/settings/ChangePassword";
import EditProfile from "./pages/settings/EditProfile";
import SettingsOverview from "./pages/settings/SettingsOverview";

function AppRoutes() {
  // Get the Current url and navigation information
  const location = useLocation();

  // It will store the previous page location 
  const background = location.state?.background;

  return (
    <>
      {/* Main Routes for the Application */}
      <Routes location={background || location}>

        {/* Landing page and other page Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/home" element={<Home />} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/pulse" element={<Pulse />} />

        {/* This Routes is to select an article */}
        <Route
          path="/article/:id"
          element={
            <>
              <Home />
              <ReaderModal />
            </>
          }
        />

        {/* This Routes are the protect without login they can't able to access this Route */}
        <Route element={<ProtectedRoute />}>
          <Route path="/saved" element={<Saved />} />
          <Route path="/myblogs" element={<MyBlogs />} />
          <Route path="/newstory" element={<NewStory />} />
          <Route path="/settings" element={<AccountLayout />}>
            <Route index element={<SettingsOverview />} />
            <Route path="profile" element={<EditProfile />} />
            <Route path="password" element={<ChangePassword />} />
          </Route>
        </Route>

        {/* Login, Register and their related Routes*/}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<Forgot />} />
        <Route path="/privacy" element={<Legal page="privacy" />} />
        <Route path="/terms" element={<Legal page="terms" />} />

        {/* Admin Related routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="posts" element={<AdminPosts />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="comments" element={<AdminComments />} />
          </Route>
        </Route>

        {/* Redirect old urls to their updated routes */}
        <Route path="/myblog" element={<Navigate to="/myblogs" replace />} />
        <Route path="/createblog" element={<Navigate to="/newstory" replace />} />
        <Route path="/signup" element={<Navigate to="/register" replace />} />
        
        {/* Redirect the unknown urls to Landing page */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Displays the article modal separately when a background page exists */}
      {background && (
        <Routes>
          <Route path="/article/:id" element={<ReaderModal />} />
        </Routes>
      )}
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <FeedProvider>
          <SavedProvider>
            <AppRoutes />
          </SavedProvider>
        </FeedProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
