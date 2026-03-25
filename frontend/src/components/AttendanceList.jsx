function AttendanceList({ students }) {
  return (
    <div className="attendance-card">
      <h2>Present Students</h2>

      {students.length === 0 ? (
        <p className="no-students">No students detected</p>
      ) : (
        <ul className="student-list">
          {students.map((student, index) => (
            <li key={index} className="student-item">
              {student}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AttendanceList;