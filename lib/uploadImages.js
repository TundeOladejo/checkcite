// uploadImages.js
import { auth} from './firebase';
import { signInAnonymously } from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

/**
 * Upload a single file to Firebase Storage under 'incidentImages/'
 * and return the download URL.
 * 
 * @param {File} file - The file to upload
 * @returns {Promise<string>} - Download URL of uploaded image
 */
const uploadImages = async (file) => {
  const storage = getStorage();
  try {
    // Sign in anonymously if not already signed in
    if (!auth.currentUser) {
      await signInAnonymously(auth);
    }

    // Create a unique filename
    const filename = `incidentImages/${Date.now()}-${file.name}`;
    const storageRef = ref(storage, filename);

    // Upload the file
    await uploadBytes(storageRef, file);

    // Get download URL
    const url = await getDownloadURL(storageRef);
    return url;
  } catch (error) {
    console.error('Upload failed:', error);
    throw error;
  }
}

export default uploadImages;
