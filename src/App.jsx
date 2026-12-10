import { Routes, Route } from "react-router-dom";
import Portfolio from "./Portfolio/Portfolio.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Portfolio />} />
      <Route path="*" element={<Portfolio />} />
    </Routes>
  );
}