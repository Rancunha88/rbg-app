import axios from "axios";
import React, { useState, useEffect } from "react";

const App = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setSelectedImage(null);
      setPreviewUrl(null);
    }
  };

  const handleProcessImage = async () => {
    if (!selectedImage || !(selectedImage instanceof File)) {
      alert("Please select a valid image file");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedImage);
      console.log("Sending image for processing:", selectedImage);
      const response = await axios.post(
        "https://alix-unforthright-chuck.ngrok-free.dev/remove-bg",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          responseType: "blob",
        },
      );
      console.log("Received processed image response:", response);
      const url = URL.createObjectURL(response.data);
      setProcessedImage(url);
    } catch (err) {
      console.error("Error:", err);
      alert("Error processing image");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!processedImage) return;
    const link = document.createElement("a");
    link.href = processedImage;
    link.download = "processed-image.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(processedImage);
  };

  return (
    <div
      className='mobile-container'
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "2rem",
        fontFamily: "Arial",
      }}
    >
      <h1>REMBG Background Remover</h1>
      <input type='file' accept='image/*' onChange={handleImageUpload} />
      <div
        className='mobile-row'
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {previewUrl && (
            <div>
              <h3>Uploaded Image:</h3>
              <img
                className='mobile-image'
                src={previewUrl}
                alt='Uploaded'
                style={{ maxWidth: "300px", margin: "1rem 0" }}
              />
            </div>
          )}
          <button
            className='mobile-button'
            style={{ marginBlock: "1rem" }}
            onClick={handleProcessImage}
            disabled={!selectedImage || loading}
          >
            {loading ? "Processing..." : "Remove Background"}
          </button>
        </div>
        {processedImage && (
          <div
            className='mobile-column'
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <h3>Processed Image:</h3>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <img
                className='mobile-image'
                src={processedImage}
                alt='Processed'
                style={{ maxWidth: "300px", margin: "1rem 0" }}
              />
              <button
                className='mobile-button'
                style={{ marginBlock: "1rem" }}
                onClick={handleDownload}
              >
                Download Result
              </button>
            </div>
          </div>
        )}
      </div>
      {/* Mobile Styles */}
      <style>
        {`
          @media (max-width: 600px) {
            .mobile-container {
              padding: 1rem;
            }
            .mobile-row {
              flex-direction: column;
              gap: 1rem;
            }
            .mobile-image {
              max-width: 100%;
              height: auto;
              margin: 0.5rem 0;
            }
            .mobile-button {
              padding: 0.5rem 1rem;
              font-size: 0.9rem;
            }
          }
        `}
      </style>
    </div>
  );
};

export default App;
