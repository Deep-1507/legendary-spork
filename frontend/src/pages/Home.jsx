import React, { useState, useEffect } from "react";

const AttendanceHomePage = () => {
  const [file, setFile] = useState(null);
  const [detectedStudents, setDetectedStudents] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [sessionActive, setSessionActive] = useState(false);

  // =============================
  // HANDLE FILE CHANGE
  // =============================

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // =============================
  // START SESSION
  // =============================

  const startSession = async () => {
    try {
      await fetch("http://localhost:5000/start-session", {
        method: "POST",
      });

      setSessionActive(true);
    } catch (error) {
      console.error(error);
    }
  };

  // =============================
  // UPLOAD IMAGE
  // =============================

  const uploadImage = async () => {
    if (!file) {
      alert("Please select a file first");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    try {
      const response = await fetch(
        "http://localhost:5000/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      setDetectedStudents(
        data.recognized_students
      );
    } catch (error) {
      console.error(error);
    }
  };

  // =============================
  // END SESSION
  // =============================

  const endSession = async () => {
    try {
      await fetch(
        "http://localhost:5000/end-session",
        {
          method: "POST",
        }
      );

      setSessionActive(false);

      fetchAttendance();
    } catch (error) {
      console.error(error);
    }
  };

  // =============================
  // FETCH ATTENDANCE DATA
  // =============================

  const fetchAttendance = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/attendance"
      );

      const data = await response.json();

      setAttendanceData(data);
    } catch (error) {
      console.error(error);
    }
  };

  // =============================
  // SESSION TIMER
  // =============================

  useEffect(() => {
    let interval;

    if (sessionActive) {
      interval = setInterval(async () => {
        try {
          const response = await fetch(
            "http://localhost:5000/session-status"
          );

          const data = await response.json();

          if (data.remainingTime !== undefined) {
            setTimeRemaining(
              Math.max(
                0,
                Math.floor(data.remainingTime)
              )
            );
          }

          if (!data.active) {
            setSessionActive(false);
            clearInterval(interval);
          }
        } catch (error) {
          console.error(error);
        }
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [sessionActive]);

  // =============================
  // FORMAT TIME
  // =============================

  const formatTime = (seconds) => {
    const minutes = Math.floor(
      seconds / 60
    );

    const remainingSeconds =
      seconds % 60;

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  // =============================
  // UI
  // =============================

  return (
    <div style={{ padding: "20px" }}>
      <h1>Attendance Home Page</h1>

      <button onClick={startSession}>
        Start Attendance
      </button>

      <button onClick={endSession}>
        End Attendance
      </button>

      <button onClick={fetchAttendance}>
        Show Attendance Data
      </button>

      <br />
      <br />

      <h2>
        Time Remaining:{" "}
        {formatTime(timeRemaining)}
      </h2>

      <hr />

      <input
        type="file"
        onChange={handleFileChange}
      />

      <button onClick={uploadImage}>
        Upload Image
      </button>

      <hr />

      <h2>Detected Students</h2>

      <ul>
        {detectedStudents.map(
          (student, index) => (
            <li key={index}>
              {student}
            </li>
          )
        )}
      </ul>

      <hr />

      <h2>Attendance Records</h2>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Name</th>
            <th>Date</th>
            <th>Timestamp</th>
          </tr>
        </thead>

        <tbody>
          {attendanceData.map(
            (record, index) => (
              <tr key={index}>
                <td>{record.name}</td>
                <td>{record.date}</td>
                <td>
                  {record.timestamp}
                </td>
              </tr>
            )
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AttendanceHomePage;