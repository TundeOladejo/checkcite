import { auth } from "./firebase";
import { signInAnonymously } from "firebase/auth";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";

/**
 * Upload multiple files to Firebase Storage under 'incidentImages/'
 * and return an array of their download URLs.
 *
 * @param {File[]} files - The files to upload
 * @returns {Promise<string[]>} - Array of download URLs of uploaded images
 */
const uploadImages = async (files) => {
  const storage = getStorage();

  try {
    // Sign in anonymously if not already signed in
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }

    // Ensure input is an array
    if (!Array.isArray(files)) {
      throw new Error("Input must be an array of files");
    }

    const uploadPromises = [];

    for (const image of files) {
      const storageRef = ref(storage, `incidentImages/${image.file.name}`);
      await uploadBytes(storageRef, image.file);
      const fileUrl = await getDownloadURL(storageRef);
      uploadPromises.push(fileUrl);
    }

    const downloadURLs = await Promise.all(uploadPromises);
    return downloadURLs;
  } catch (error) {
    console.error("Upload failed:", error);
    throw error;
  }
};

export default uploadImages;
