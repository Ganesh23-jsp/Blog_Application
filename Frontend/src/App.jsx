import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import { AuthProvider } from "./context/AuthContext";
import { FeedProvider } from "./context/FeedContext";
import { SavedProvider } from "./context/SavedContext";
import { ToastProvider } from "./context/ToastContext";
import Article from "./pages/Article";
import Explore from "./pages/Explore";
import Forgot from "./pages/Forgot";
import Home from "./pages/Home";
import Login from "./pages/Login";
import MyBlogs from "./pages/MyBlogs";
import NewStory from "./pages/NewStory";
import Register from "./pages/Register";
import Saved from "./pages/Saved";
import AccountLayout from "./pages/settings/AccountLayout";
import ChangePassword from "./pages/settings/ChangePassword";
import EditProfile from "./pages/settings/EditProfile";
import SettingsOverview from "./pages/settings/SettingsOverview";

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <FeedProvider>
          <SavedProvider>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/article/:id" element={<Article />} />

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

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<Forgot />} />

              {/* old URLs from the earlier version */}
              <Route path="/myblog" element={<Navigate to="/myblogs" replace />} />
              <Route path="/createblog" element={<Navigate to="/newstory" replace />} />
              <Route path="/signup" element={<Navigate to="/register" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </SavedProvider>
        </FeedProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
