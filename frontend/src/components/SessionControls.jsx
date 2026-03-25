import axios from "axios";
import { useState } from "react";

function SessionControls({
  setStudents,
  setRefreshTrigger
}) {

  const [loading, setLoading] =
    useState(false);

  const [sessionActive,
    setSessionActive] =
    useState(false);

  // =============================
  // START SESSION
  // =============================

  const startSession = async () => {

    if (sessionActive) return;

    try {

      setLoading(true);

      await axios.post(
        "http://localhost:5000/api/start-session"
      );

      alert(
        "Attendance session started"
      );

      setStudents([]);

      setSessionActive(true);

    } catch (error) {

      console.error(error);

      alert(
        "Failed to start session"
      );

    }

    setLoading(false);

  };

  // =============================
  // END SESSION
  // =============================

  const endSession = async () => {

    if (!sessionActive) return;

    try {

      setLoading(true);

      const response =
        await axios.post(
          "http://localhost:5000/api/end-session"
        );

      setStudents(
        response.data
          .present_students || []
      );

      alert(
        "Attendance finalized"
      );

      setSessionActive(false);

      // refresh attendance table

      if (setRefreshTrigger) {

        setRefreshTrigger(
          prev => !prev
        );

      }

    } catch (error) {

      console.error(error);

      alert(
        "Failed to finalize session"
      );

    }

    setLoading(false);

  };

  return (

    <div className="session-controls">

      <button
        className="start-btn"
        onClick={startSession}
        disabled={
          sessionActive || loading
        }
      >
        {loading
          ? "Processing..."
          : "Start Attendance"}
      </button>

      <button
        className="end-btn"
        onClick={endSession}
        disabled={
          !sessionActive || loading
        }
      >
        End Attendance
      </button>

    </div>

  );

}

export default SessionControls;