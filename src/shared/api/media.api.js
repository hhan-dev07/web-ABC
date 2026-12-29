// Sources: docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas; docs/database/schema.md#4-storage-bucket-news-media
import { CLOUDINARY_CONFIG } from '../config/env.js';
import { supabaseClient } from './supabase.client.js';

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export const MediaAPI = {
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
    if (!supabaseClient) {
      throw new Error('Chưa cấu hình kết nối Supabase để tải ảnh lên.');
    }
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
    if (!filePath || !supabaseClient) return;
    await supabaseClient.storage.from('news-media').remove([filePath]);
  },

  async safeRemoveFromSupabase(filePath, contextLabel = '') {
    if (!filePath) return true;
    try {
      await this.removeFromSupabase(filePath);
      return true;
    } catch (err) {
      const suffix = contextLabel ? ` (${contextLabel})` : '';
      console.warn(`Không thể xóa tệp Storage${suffix}:`, err);
      return false;
    }
  },

  uploadVideoToCloudinary(file, onProgress) {
    return new Promise((resolve, reject) => {
      if (!CLOUDINARY_CONFIG.cloudName || !CLOUDINARY_CONFIG.uploadPreset) {
        return reject(new Error('Chưa cấu hình VITE_CLOUDINARY_CLOUD_NAME / VITE_CLOUDINARY_UPLOAD_PRESET trong tệp .env'));
      }
      if (file.size > MAX_VIDEO_BYTES) {
        return reject(new Error('Dung lượng video vượt quá 100MB. Vui lòng nén nhẹ video trước khi tải lên.'));
      }

      const url = `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUDINARY_CONFIG.cloudName)}/video/upload`;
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
          let res;
          try {
            res = JSON.parse(xhr.responseText);
          } catch (_) {
            return reject(new Error('Phản hồi từ Cloudinary không hợp lệ (JSON lỗi).'));
          }
          if (!res || typeof res.secure_url !== 'string' || !res.secure_url) {
            return reject(new Error('Phản hồi từ Cloudinary thiếu đường dẫn video (secure_url).'));
          }
          resolve(res.secure_url.replace('/upload/', '/upload/f_auto,q_auto/'));
        } else {
          let errMsg = 'Lỗi tải video lên Cloudinary';
          try {
            errMsg = JSON.parse(xhr.responseText).error?.message || errMsg;
          } catch (_) {
            // Keep default message when response body is not JSON
          }
          reject(new Error(errMsg));
        }
      };

      xhr.onerror = () => reject(new Error('Mất kết nối mạng khi đang tải video lên Cloudinary.'));
      xhr.send(formData);
    });
  }
};
