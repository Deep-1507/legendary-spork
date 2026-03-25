const multer = require("multer");
const { spawn } = require("child_process");
const path = require("path");

const {
  startSession,
  addDetectedStudents,
  finalizeSession,
  getSessionStatus
} = require("../services/sessionManager");

const upload = multer({
  dest: "uploads/"
});


// =============================
// START SESSION
// =============================

exports.startSessionController = (req, res) => {

  startSession(5); // 5 minutes session

  console.log("Attendance session started");

  res.json({
    message: "Attendance session started"
  });

};



// =============================
// UPLOAD IMAGE
// =============================

exports.uploadImage = [

  upload.single("image"),

  (req, res) => {

    if (!req.file) {
      return res.status(400).json({
        error: "No file uploaded"
      });
    }

    const imagePath = req.file.path;

    const scriptPath = path.join(
      __dirname,
      "../../model/predict.py"
    );

    const python = spawn(
      "conda",
      [
        "run",
        "-n",
        "cv",
        "python",
        scriptPath,
        imagePath
      ]
    );

    let result = "";

    python.stdout.on("data", (data) => {
      result += data.toString();
    });

    python.stderr.on("data", (data) => {
      console.error(data.toString());
    });

    python.on("close", () => {

      const lines = result
        .trim()
        .split("\n")
        .filter(line => line.trim() !== "");

      const lastLine =
        lines[lines.length - 1];

      console.log("Python output:", lastLine);

      // =============================
      // NO FACE OR UNKNOWN
      // =============================

      if (
        lastLine === "NO_FACE" ||
        lastLine === "UNKNOWN"
      ) {

        return res.json({
          recognized_students: []
        });

      }

      // =============================
      // PARSE RECOGNIZED STUDENTS
      // =============================

      let recognizedStudents = [];

      try {

        const parsed =
          JSON.parse(lastLine);

        // CASE 1:
        // {"names": ["vansh"]}

        if (
          parsed.names &&
          Array.isArray(parsed.names)
        ) {

          recognizedStudents =
            parsed.names;

        }

        // CASE 2:
        // ["vansh"]

        else if (
          Array.isArray(parsed)
        ) {

          recognizedStudents =
            parsed;

        }

      } catch (error) {

        // CASE 3:
        // "vansh,rahul"

        recognizedStudents =
          lastLine.split(",");

      }

      console.log(
        "Detected students:",
        recognizedStudents
      );

      // =============================
      // ADD TO SESSION
      // =============================

      addDetectedStudents(
        recognizedStudents
      );

      res.json({
        recognized_students:
          recognizedStudents
      });

    });

  }

];



// =============================
// END SESSION
// =============================

exports.endSessionController = (req, res) => {

  const finalStudents =
    finalizeSession();

  console.log(
    "Final students:",
    finalStudents
  );

  res.json({

    message:
      "Attendance finalized",

    present_students:
      finalStudents

  });

};



// =============================
// SESSION STATUS
// =============================

exports.getSessionStatusController =
  (req, res) => {

    const status =
      getSessionStatus();

    res.json(status);

};


// =============================
// GET ATTENDANCE DATA
// =============================

exports.getAttendanceController = (req, res) => {

  const fs = require("fs");
  const path = require("path");

  try {

    const filePath = path.join(
      __dirname,
      "../data/attendance.json"
    );

    const data = fs.readFileSync(
      filePath,
      "utf-8"
    );

    res.json(
      JSON.parse(data)
    );

  } catch (error) {

    console.error(error);

    res.status(500).json({
      error:
        "Failed to read attendance data"
    });

  }

};