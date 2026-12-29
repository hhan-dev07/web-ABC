// Sources: docs/02_REQUIREMENTS.md#FR-011; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin
import { AnnouncementsAPI } from '../shared/api/announcements.api.js';
import { LeadsAPI } from '../shared/api/leads.api.js';
import { NewsAPI } from '../shared/api/news.api.js';
import { StudentsAPI } from '../shared/api/students.api.js';
import { TeachersAPI } from '../shared/api/teachers.api.js';

export async function exportBackupJSON() {
  let newsRes;
  let teachersRes;
  let studentsRes;
  let announcementsRes;
  let leadsRes;

  try {
    [newsRes, teachersRes, studentsRes, announcementsRes, leadsRes] = await Promise.all([
      NewsAPI.getAll('all', 'all'),
      TeachersAPI.getAll('all'),
      StudentsAPI.getAll('all'),
      AnnouncementsAPI.getAll(false),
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
    top_students: studentsRes.error ? [] : (studentsRes.data || []),
    announcements: announcementsRes.error ? [] : (announcementsRes.data || []),
    leads: leadsRes.error ? [] : (leadsRes.data || [])
  };

  if (studentsRes.error) {
    backupPayload.top_students_error = studentsRes.error.message || 'Không thể tải bảng top_students.';
  }
  if (announcementsRes.error) {
    backupPayload.announcements_error = announcementsRes.error.message || 'Không thể tải bảng announcements.';
  }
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

  const warnings = [];
  if (studentsRes.error) warnings.push(`bảng top_students (${studentsRes.error.message})`);
  if (announcementsRes.error) warnings.push(`bảng announcements (${announcementsRes.error.message})`);
  if (leadsRes.error) warnings.push(`bảng leads (${leadsRes.error.message})`);
  if (warnings.length > 0) {
    alert('Đã xuất backup bài viết & giáo viên. Lưu ý: chưa tải được ' + warnings.join(', ') + '.');
  }
}
