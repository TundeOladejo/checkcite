'use client';

import { useState, useEffect } from 'react';
import { FaRegTrashAlt } from 'react-icons/fa';
import { IoCloudUpload } from 'react-icons/io5';
import { uploadToCloudinary } from '@/app/actions/cloudinary';
import { toast } from "sonner";

export function CloudinaryUploader({ 
  onUploadComplete, 
  maxFiles = 3, 
  folderPath,
  userRole,
  existingImages = [],
  index 
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrls, setPreviewUrls] = useState(existingImages);
  const [tempPreviews, setTempPreviews] = useState([]);
  const [pendingFiles, setPendingFiles] = useState([]);

  const handleFileChange = (e) => {
    if (!e.target.files) return;
    
    const files = Array.from(e.target.files);
    const totalFiles = previewUrls.length + tempPreviews.length + files.length;

    // Check total file limit
    if (totalFiles > maxFiles) {
      toast.error(`You can upload a maximum of ${maxFiles} images.`);
      return;
    }

    // Filter out files over 5MB
    const validFiles = files.filter(file => {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is larger than 5MB and will be skipped.`);
        return false;
      }
      return true;
    });

    // Show preview
    const newTempPreviews = validFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));

    setTempPreviews([...tempPreviews, ...newTempPreviews]);
    setPendingFiles([...pendingFiles, ...validFiles]);
  };

  const handleUploadToCloudinary = async () => {
    if (pendingFiles.length === 0) {
      toast.warning("Please select image(s) before uploading.");
      return;
    }

    setIsUploading(true);
    const uploadedUrls = [];

    try {
      for (const file of pendingFiles) {
        const base64 = await convertToBase64(file);
        const result = await uploadToCloudinary(base64, folderPath);
        uploadedUrls.push(result.url);
      }

      const updatedUrls = [...previewUrls, ...uploadedUrls];
      setPreviewUrls(updatedUrls);
      setTempPreviews([]);
      setPendingFiles([]);
      onUploadComplete(updatedUrls);
      toast.success("Images uploaded successfully.");
    } catch (error) {
      console.error('Upload error:', error);
      toast.error("Failed to upload some images.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleImageDelete = (imgIndex, isTemp = false) => {
    if (isTemp) {
      const updatedPreviews = [...tempPreviews];
      const updatedPending = [...pendingFiles];
      updatedPreviews.splice(imgIndex, 1);
      updatedPending.splice(imgIndex, 1);
      setTempPreviews(updatedPreviews);
      setPendingFiles(updatedPending);
    } else {
      const updated = previewUrls.filter((_, i) => i !== imgIndex);
      setPreviewUrls(updated);
      onUploadComplete(updated);
    }
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result?.toString().split(',')[1] || '');
      reader.onerror = error => reject(error);
    });
  };

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      tempPreviews.forEach(p => URL.revokeObjectURL(p.preview));
    };
  }, [tempPreviews]);

  return (
    <div className="mt-4 flex flex-col items-center w-full">
      {userRole !== "supervisor" && userRole !== "admin" && (
        <>
          <label htmlFor={`file-upload-${index}`} className="cursor-pointer w-full">
            <div className="border border-dashed border-gray-400 p-4 py-8 flex flex-col items-center">
              <IoCloudUpload className="h-6 w-6" />
              <span className="py-2">
                Upload up to {maxFiles - (previewUrls.length + tempPreviews.length)} images (max 5MB each)
              </span>
            </div>
          </label>
          <input
            id={`file-upload-${index}`}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileChange}
            className="hidden"
            disabled={(previewUrls.length + tempPreviews.length) >= maxFiles}
          />
        </>
      )}

      <div className="flex flex-wrap mt-4 gap-4">
        {/* Permanent Images */}
        {previewUrls.map((url, imgIndex) => (
          <div key={`perm-${imgIndex}`} className="relative">
            <img
              src={url}
              alt={`Uploaded ${imgIndex}`}
              className="max-w-[150px] max-h-[80px] object-cover rounded-md"
            />
            {userRole !== "supervisor" && userRole !== "admin" && (
              <button
                className="absolute top-0 right-0 bg-white text-red-600 rounded-full p-1"
                onClick={() => handleImageDelete(imgIndex)}
              >
                <FaRegTrashAlt />
              </button>
            )}
          </div>
        ))}

        {/* Temporary Previews */}
        {tempPreviews.map((preview, imgIndex) => (
          <div key={`temp-${imgIndex}`} className="relative">
            <img
              src={preview.preview}
              alt={`Pending ${imgIndex}`}
              className="max-w-[150px] max-h-[80px] object-cover rounded-md opacity-70"
            />
            <button
              className="absolute top-0 right-0 bg-white text-red-600 rounded-full p-1"
              onClick={() => handleImageDelete(imgIndex, true)}
            >
              <FaRegTrashAlt />
            </button>
          </div>
        ))}
      </div>

      {/* Upload Fix Button */}
      {userRole !== "supervisor" && userRole !== "admin" && (
        <button
          className="mt-4 bg-[#D22779] text-white px-4 py-2 rounded disabled:opacity-50"
          onClick={handleUploadToCloudinary}
          disabled={isUploading || pendingFiles.length === 0}
        >
          {isUploading ? "Uploading..." : "Upload Fix"}
        </button>
      )}
    </div>
  );
}
