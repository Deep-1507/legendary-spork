import { useState, useEffect } from "react";
import "./AttendanceRecords.css";

function AttendanceRecords({ refreshTrigger }) {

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

  // Auto refresh when session ends

  useEffect(() => {

    if (refreshTrigger) {

      fetchAttendance();

    }

  }, [refreshTrigger]);

  return (

    <div className="attendance-card">

      <h2>Attendance Records</h2>

      <button onClick={fetchAttendance}>

        {loading
          ? "Loading..."
          : "Show Attendance Data"}

      </button>

      <br />
      <br />

      {records.length === 0 ? (

        <p>No attendance records yet</p>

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
              (record, index) => {

                const time =
                  new Date(
                    record.timestamp
                  ).toLocaleTimeString();

                return (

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
                      {time}
                    </td>

                  </tr>

                );

              }
            )}

          </tbody>

        </table>

      )}

    </div>

  );

}

export default AttendanceRecords;