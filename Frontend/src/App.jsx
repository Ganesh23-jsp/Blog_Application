import { Routes, Route } from "react-router-dom";
import Home from "./Components/home";
import Login from "./Components/login";
import Signup from "./Components/signup";
import Forget from "./Components/forget";
import CreateBlog from "./Components/createblog";
import MyBlog from "./Components/myblog";
import Explore from "./Components/explore";
function App() {
  return (
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/explore" element={<Explore />} />
        <Route path="/myblog" element={<MyBlog />} />
        <Route path="/login" element={<Login />} />
        <Route path="/Signup" element={<Signup />} />
        <Route path="/forgot-password" element={<Forget />} />
        <Route path="/createblog" element={<CreateBlog />} />
      </Routes>
  );
}

export default App;