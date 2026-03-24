import { useState } from "react";
import UploadImage from "./components/UploadImage";
import AttendanceList from "./components/AttendanceList";
import "./styles/App.css"; // <-- import CSS here

function App() {
  const [students, setStudents] = useState([]);

  return (
    <div className="container">
      <h1>Face Attendance System</h1>
      <UploadImage setStudents={setStudents} />
      <AttendanceList students={students} />
    </div>
  );
}

export default App;