const multer = require("multer");
const { spawn } = require("child_process");
const path = require("path");

const upload = multer({
  dest: "uploads/"
});

exports.uploadImage = [

  upload.single("image"),

  (req, res) => {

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

      if (
        lastLine === "NO_FACE" ||
        lastLine === "UNKNOWN"
      ) {
        return res.json({
          recognized_students: []
        });
      }

      res.json({
        recognized_students:
          lastLine.split(",")
      });

    });

  }

];