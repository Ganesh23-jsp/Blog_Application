import { Routes, Route } from "react-router-dom";
import Home from "./Components/home";
import Login from "./Components/login";

function App() {
  return (
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/myblock" element={<h1>My Block</h1>} />
        <Route path="//login" element={<Login />} />
      </Routes>
  );
}

export default App;