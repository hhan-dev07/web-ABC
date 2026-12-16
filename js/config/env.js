// Tệp cấu hình kết nối Supabase dùng chung cho index.html và admin.html
const SUPABASE_URL = 'https://jnbsqqbqnytnrmliwhut.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_iLabniws-lt-3CLU_i9p4A_M78rc4i6';

// Khởi tạo client Supabase dùng chung toàn trang
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const CLOUDINARY_CONFIG = {
  cloudName: 'wvkxo9tp',
  uploadPreset: 'trungtam_abc_unsigned'
};
