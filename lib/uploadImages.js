import { createClient } from "@/lib/supabase/client";

/**
 * Upload multiple files to Supabase Storage under 'incident-images/'
 * and return an array of their public URLs.
 *
 * @param {File[]} files - The files to upload
 * @returns {Promise<string[]>} - Array of public URLs of uploaded images
 */
const uploadImages = async (files) => {
  const supabase = createClient();

  try {
    // Ensure input is an array
    if (!Array.isArray(files)) {
      throw new Error("Input must be an array of files");
    }

    const uploadPromises = [];

    for (const image of files) {
      // Generate unique filename with timestamp to prevent collisions
      const timestamp = Date.now();
      const fileExt = image.file.name.split('.').pop();
      const fileName = `${timestamp}.${fileExt}`;
      const filePath = `incident-images/${fileName}`;

      // Upload file to storage
      const { error: uploadError } = await supabase.storage
        .from('incidents')
        .upload(filePath, image.file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('incidents')
        .getPublicUrl(filePath);

      uploadPromises.push(publicUrl);
    }

    const downloadURLs = await Promise.all(uploadPromises);
    return downloadURLs;
  } catch (error) {
    console.error("Upload failed:", error);
    throw error;
  }
};

export default uploadImages;