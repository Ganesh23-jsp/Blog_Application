import { Routes, Route } from "react-router-dom";
import Home from "./Components/home";
import Login from "./Components/login";
import Signup from "./Components/signup";
import Forget from "./Components/forget";
import CreateBlog from "./Components/createblog";
function App() {
  return (
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/myblock" element={<h1>My Block</h1>} />
        <Route path="/login" element={<Login />} />
        <Route path="/Signup" element={<Signup />} />
        <Route path="/forgot-password" element={<Forget />} />
        <Route path="/createblog" element={<CreateBlog />} />
      </Routes>
  );
}

export default App;