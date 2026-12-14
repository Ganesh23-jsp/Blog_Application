import { Routes, Route } from "react-router-dom";
import Home from "./Components/home";

function App() {
  return (
      <Routes>
        <Route path="/" element={<Home/>} />
        <Route path="/myblock" element={<h1>My Block</h1>} />
      </Routes>
  );
}

export default App;