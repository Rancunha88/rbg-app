import axios from "axios";
import React, { useState, useEffect } from "react";
import { Button } from './components/ui/button';
import { Field, FieldDescription, FieldLabel } from "./components/ui/field"
import { Input } from "./components/ui/input"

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
  <div className="flex flex-col items-center p-8 font-sans max-sm:p-4 gap-6">
    <h1 className="text-4xl font-bold tracking-tight">REMBG Background Remover</h1>

    <Field className="w-64">
      <FieldLabel>Select an Image</FieldLabel>
      <Input type="file" accept="image/*" onChange={handleImageUpload} className="w-64" />
    </Field>
    
    <div className="flex items-center gap-4 max-sm:flex-col">
      <div className="flex flex-col items-center">
        {previewUrl && (
          <div>
            <h3>Uploaded Image:</h3>
            <img
              className="max-w-72 my-4 max-sm:max-w-full max-sm:my-2"
              src={previewUrl}
              alt="Uploaded"
            />
          </div>
        )}
        <Button
          className="px-4 py-2 text-sm my-4 rounded-sm"
          onClick={handleProcessImage}
          disabled={!selectedImage || loading}
        >
          {loading ? "Processing..." : "Remove Background"}
        </Button>
      </div>
      {processedImage && (
        <div className="flex flex-col">
          <h3>Processed Image:</h3>
          <div className="flex flex-col items-center">
            <img
              className="max-w-72 my-4 max-sm:max-w-full max-sm:my-2"
              src={processedImage}
              alt="Processed"
            />
            <Button
              className="px-4 py-2 text-sm my-4 rounded-sm"
              onClick={handleDownload}
            >
              Download Result
            </Button>
          </div>
        </div>
      )}
    </div>
  </div>
);
};

export default App;
