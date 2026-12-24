// Sources: docs/02_REQUIREMENTS.md#FR-011; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin
import { LeadsAPI } from '../shared/api/leads.api.js';
import { NewsAPI } from '../shared/api/news.api.js';
import { TeachersAPI } from '../shared/api/teachers.api.js';

export async function exportBackupJSON() {
  let newsRes;
  let teachersRes;
  let leadsRes;

  try {
    [newsRes, teachersRes, leadsRes] = await Promise.all([
      NewsAPI.getAll('all', 'all'),
      TeachersAPI.getAll('all'),
      LeadsAPI.getAll('all')
    ]);
  } catch (err) {
    alert('Không thể tải dữ liệu sao lưu: ' + (err?.message || 'Lỗi kết nối.'));
    return;
  }

  if (newsRes.error || teachersRes.error) {
    const detail = newsRes.error?.message || teachersRes.error?.message || 'Lỗi kết nối.';
    alert('Không thể tải dữ liệu sao lưu: ' + detail);
    return;
  }

  const backupPayload = {
    exported_at: new Date().toISOString(),
    news_posts: newsRes.data || [],
    teachers: teachersRes.data || [],
    leads: leadsRes.error ? [] : (leadsRes.data || [])
  };

  if (leadsRes.error) {
    backupPayload.leads_error = leadsRes.error.message || 'Không thể tải bảng leads.';
  }

  const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-trungtam-abc-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  if (leadsRes.error) {
    alert('Đã xuất backup bài viết & giáo viên. Lưu ý: bảng leads chưa tải được (' + leadsRes.error.message + ').');
  }
}
