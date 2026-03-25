import { useState } from "react";

import UploadImage from "./components/UploadImage";
import AttendanceList from "./components/AttendanceList";
import SessionControls from "./components/SessionControls";
import SessionTimer from "./components/SessionTimer";
import AttendanceRecords from "./components/AttendanceRecords";

import "./styles/App.css";

function App() {

  const [students, setStudents] = useState([]);

  const [refreshTrigger, setRefreshTrigger] = useState(false);

  return (

    <div className="app-background">

      <div className="container">

        <h1 className="title">
          Face Attendance System
        </h1>

        <SessionControls
          setStudents={setStudents}
          setRefreshTrigger={
            setRefreshTrigger
          }
        />

        <SessionTimer />

        <UploadImage
          setStudents={setStudents}
        />

        <AttendanceList
          students={students}
        />

        <AttendanceRecords
          refreshTrigger={
            refreshTrigger
          }
        />

      </div>

    </div>

  );

}

export default App;