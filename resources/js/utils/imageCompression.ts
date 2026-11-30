/**
 * Kompres gambar di sisi browser ke format WebP agar ringan dan seragam.
 */
export const compressImageToWebp = async (
  fileToCompress: File,
  maxDimension = 1600,
  quality = 0.85
): Promise<File> => {
  if (fileToCompress.type === 'image/webp' && fileToCompress.size <= 1.2 * 1024 * 1024) {
    return fileToCompress;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(fileToCompress);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > maxDimension || height > maxDimension) {
        if (width > height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const compressedFile = new File(
                [blob],
                fileToCompress.name.replace(/\.[^/.]+$/, '') + '.webp',
                {
                  type: 'image/webp',
                  lastModified: Date.now(),
                }
              );
              resolve(compressedFile);
            } else {
              resolve(fileToCompress);
            }
          },
          'image/webp',
          quality
        );
      } else {
        resolve(fileToCompress);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(fileToCompress);
    };

    img.src = objectUrl;
  });
};
