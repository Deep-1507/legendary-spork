import axios from "axios";

function SessionControls({ setStudents }) {

  const startSession = async () => {
    try {
      await axios.post(
        "http://localhost:5000/api/start-session"
      );

      alert("Attendance session started");

      setStudents([]);

    } catch (error) {
      console.error(error);
      alert("Failed to start session");
    }
  };

  const endSession = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/end-session"
      );

      setStudents(
        response.data.present_students || []
      );

      alert("Attendance finalized");

    } catch (error) {
      console.error(error);
      alert("Failed to finalize session");
    }
  };

  return (
    <div className="session-controls">

      <button
        className="start-btn"
        onClick={startSession}
      >
        Start Attendance
      </button>

      <button
        className="end-btn"
        onClick={endSession}
      >
        End Attendance
      </button>

    </div>
  );
}

export default SessionControls;