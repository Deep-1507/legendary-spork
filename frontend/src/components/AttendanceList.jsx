function AttendanceList({ students }) {
  return (
    <div>
      <h2>Present Students</h2>
      {students.length === 0 ? (
        <p>No students detected</p>
      ) : (
        <ul style={{ listStyle: "disc", paddingLeft: "20px" }}>
          {students.map((student, index) => (
            <li key={index} style={{ padding: "5px 0", color: "#2c3e50" }}>
              {student}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default AttendanceList;