const MediaAPI = {
  compressImageToWebP(file, maxWidth = 1200, quality = 0.82) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error('Không thể nén ảnh'))),
            'image/webp',
            quality
          );
        };
        img.onerror = () => reject(new Error('Tệp ảnh không hợp lệ hoặc bị hỏng.'));
      };
      reader.onerror = () => reject(new Error('Không thể đọc tệp từ máy tính.'));
    });
  },

  async uploadImageToSupabase(file, folder, maxWidth = 1200, quality = 0.82) {
    const compressedBlob = await this.compressImageToWebP(file, maxWidth, quality);
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.webp`;
    const filePath = `${folder}/${fileName}`;

    const { error: uploadError } = await supabaseClient.storage
      .from('news-media')
      .upload(filePath, compressedBlob, { contentType: 'image/webp' });

    if (uploadError) throw uploadError;

    const { data: publicUrlData } = supabaseClient.storage
      .from('news-media')
      .getPublicUrl(filePath);

    return {
      publicUrl: publicUrlData.publicUrl,
      filePath,
      originalKB: (file.size / 1024).toFixed(0),
      compressedKB: (compressedBlob.size / 1024).toFixed(0)
    };
  },

  async removeFromSupabase(filePath) {
    if (!filePath) return { ok: true, error: null };
    const { error } = await supabaseClient.storage.from('news-media').remove([filePath]);
    if (error) {
      console.warn('Không thể xóa tệp trên Supabase Storage:', error.message);
      return { ok: false, error };
    }
    return { ok: true, error: null };
  },

  uploadVideoToCloudinary(file, onProgress) {
    return new Promise((resolve, reject) => {
      if (typeof CLOUDINARY_CONFIG === 'undefined' || !CLOUDINARY_CONFIG.cloudName || !CLOUDINARY_CONFIG.uploadPreset) {
        return reject(new Error('Chưa cấu hình đầy đủ CLOUDINARY_CONFIG trong tệp js/config/env.js'));
      }
      if (file.size > 100 * 1024 * 1024) {
        return reject(new Error('Dung lượng video vượt quá 100MB. Vui lòng nén nhẹ video trước khi tải lên.'));
      }

      const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/video/upload`;
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);

      const xhr = new XMLHttpRequest();
      xhr.open('POST', url, true);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && typeof onProgress === 'function') {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const res = JSON.parse(xhr.responseText);
          resolve(res.secure_url.replace('/upload/', '/upload/f_auto,q_auto/'));
        } else {
          let errMsg = 'Lỗi tải video lên Cloudinary';
          try {
            errMsg = JSON.parse(xhr.responseText).error?.message || errMsg;
          } catch (_) {}
          reject(new Error(errMsg));
        }
      };

      xhr.onerror = () => reject(new Error('Mất kết nối mạng khi đang tải video lên Cloudinary.'));
      xhr.send(formData);
    });
  }
};
