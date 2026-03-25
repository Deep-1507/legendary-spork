import { useState } from "react";
import "./AttendanceRecords.css";

function AttendanceRecords() {

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchAttendance = async () => {

    setLoading(true);

    try {

      const response = await fetch(
        "http://localhost:5000/api/attendance"
      );

      const data = await response.json();

      setRecords(data);

    } catch (error) {

      console.error(error);

    }

    setLoading(false);

  };

  // Format timestamp nicely

  const formatTime = (timestamp) => {

    const date = new Date(timestamp);

    return date.toLocaleTimeString(
      [],
      {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }
    );

  };

  return (

    <div className="attendance-card">

      <h2 className="title">
        Attendance Records
      </h2>

      <button
        className="primary-btn"
        onClick={fetchAttendance}
      >
        {loading
          ? "Loading..."
          : "Show Attendance Data"}
      </button>

      <br />
      <br />

      {records.length === 0 ? (

        <p className="no-students">
          No attendance records yet
        </p>

      ) : (

        <table className="attendance-table">

          <thead>

            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Date</th>
              <th>Time</th>
            </tr>

          </thead>

          <tbody>

            {records.map(
              (record, index) => (

                <tr key={index}>

                  <td>
                    {index + 1}
                  </td>

                  <td>
                    {record.name}
                  </td>

                  <td>
                    {record.date}
                  </td>

                  <td>
                    {formatTime(
                      record.timestamp
                    )}
                  </td>

                </tr>

              )
            )}

          </tbody>

        </table>

      )}

    </div>

  );

}

export default AttendanceRecords;