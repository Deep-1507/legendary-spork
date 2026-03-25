const fs = require("fs");
const path = require("path");

const {
  getCurrentTimestamp,
  getCurrentDate
} = require("../utils/timeUtils");

const studentsPath = path.join(
  __dirname,
  "../data/students.json"
);

const attendancePath = path.join(
  __dirname,
  "../data/attendance.json"
);

let currentSession = null;

function startSession(durationMinutes = 5) {

  currentSession = {
    startTime: new Date(),
    duration: durationMinutes,
    detectedStudents: new Set()
  };

  console.log("Attendance session started");

  return currentSession;
}

function addDetectedStudents(students) {

  if (!currentSession) {
    console.log("No active session");
    return;
  }

  const allStudents =
    JSON.parse(
      fs.readFileSync(studentsPath)
    );

  students.forEach(name => {

    const exists =
      allStudents.find(
        s =>
          s.name.toLowerCase() ===
          name.toLowerCase()
      );

    if (exists) {

      currentSession
        .detectedStudents
        .add(name);

    }

  });

}

function finalizeSession() {

  if (!currentSession) {

    console.log("No session to finalize");

    return [];

  }

  let attendance = [];

  if (fs.existsSync(attendancePath)) {

    attendance = JSON.parse(
      fs.readFileSync(attendancePath)
    );

  }

  const today = getCurrentDate();

  currentSession
    .detectedStudents
    .forEach(name => {

      const alreadyMarked =
        attendance.find(
          record =>
            record.name === name &&
            record.date === today
        );

      if (!alreadyMarked) {

        attendance.push({

          name: name,

          date: today,

          timestamp:
            getCurrentTimestamp()

        });

      }

    });

  fs.writeFileSync(
    attendancePath,
    JSON.stringify(
      attendance,
      null,
      2
    )
  );

  console.log("Attendance saved");

  const finalStudents =
    Array.from(
      currentSession.detectedStudents
    );

  currentSession = null;

  return finalStudents;

}


function getSessionStatus() {

  // No session started

  if (!currentSession) {

    return {
      active: false,
      remainingTime: 0
    };

  }

  const now = new Date();

  const elapsedSeconds =
    (now - currentSession.startTime) / 1000;

  const totalSeconds =
    currentSession.duration * 60;

  const remainingTime =
    totalSeconds - elapsedSeconds;

  // Session expired

  if (remainingTime <= 0) {

    currentSession = null;

    return {
      active: false,
      remainingTime: 0
    };

  }

  return {

    active: true,

    remainingTime: Math.floor(
      remainingTime
    )

  };

}

module.exports = {

  startSession,

  addDetectedStudents,

  finalizeSession,

  getSessionStatus

};