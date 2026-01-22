// src/App.js
import React, { useState } from "react";
import axios from "axios";

const App = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(URL.createObjectURL(file));
    }
  };

  const handleProcessImage = async () => {
    if (!selectedImage) return alert("Please upload an image first!");

    const input = document.createElement("input");
    input.type = "file";
    const file = input.files[0]; // Simulate file selection (replace with actual file from state)

    const formData = new FormData();
    formData.append("file", file);

    setLoading(true);
    try {
      const response = await axios.post(
        "http://13.50.243.35/remove-bg",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // Convert base64 to data URL for display
      const base64Image = response.data;
      setProcessedImage(`data:image/png;base64,${base64Image}`);
    } catch (error) {
      console.error(error);
      alert("Error processing image.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!processedImage) return;
    const link = document.createElement("a");
    link.href = processedImage;
    link.download = "processed-image.png";
    link.click();
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "2rem",
        fontFamily: "Arial",
      }}
    >
      <h1>REMBG Background Remover</h1>

      <div>
        <input type='file' accept='image/*' onChange={handleImageUpload} />
        {selectedImage && (
          <div >
            <h3>Uploaded Image:</h3>
            <img
              src={selectedImage}
              alt='Uploaded'
              style={{ maxWidth: "300px", margin: "1rem 0" }}
            />
          </div>
        )}
      </div>

      <div>
        <button style={{ marginBlock: "1rem" }}
          onClick={handleProcessImage}
          disabled={!selectedImage || loading}
        >
          {loading ? "Processing..." : "Remove Background"}
        </button>
      </div>

      {processedImage && (
        <div style={{ border: "1px dashed grey" }}>
          <h3>Processed Image:</h3>
          <img
            src={processedImage}
            alt='Processed'
            style={{ maxWidth: "300px", margin: "1rem 0" }}
          />
          <button onClick={handleDownload}>Download Result</button>
        </div>
      )}
    </div>
  );
};

export default App;
