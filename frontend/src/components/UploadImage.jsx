import { useState } from "react";
import axios from "axios";

function UploadImage({ setStudents }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    if (!file) {
      alert("Please select an image");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      setStudents(response.data.recognized_students || []);
    } catch (error) {
      console.error(error);
      alert("Upload failed. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="upload-card">
      <h2>Upload Class Image</h2>

      <div className="upload-box">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button onClick={handleUpload} disabled={loading}>
          {loading ? "Processing Image..." : "Upload Image"}
        </button>
      </div>
    </div>
  );
}

export default UploadImage;