// Sources: docs/02_REQUIREMENTS.md#FR-008; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin
import { LeadsAPI } from '../shared/api/leads.api.js';
import { NewsAPI } from '../shared/api/news.api.js';
import { StudentsAPI } from '../shared/api/students.api.js';
import { TeachersAPI } from '../shared/api/teachers.api.js';
import { escapeHtml } from '../shared/utils/dom.js';

function updateLeadCountUI(newCount, hasError) {
  const badgeEl = document.getElementById('leads-new-badge');
  const noteEl = document.getElementById('leads-new-note');
  const tabCountEl = document.getElementById('tab-leads-count');

  if (hasError) {
    if (badgeEl) badgeEl.textContent = '—';
    if (noteEl) noteEl.textContent = 'chưa migrate bảng leads';
    tabCountEl?.classList.add('hidden');
    return;
  }

  const safeCount = Number.isFinite(newCount) && newCount > 0 ? newCount : 0;
  if (badgeEl) badgeEl.textContent = String(safeCount);
  if (noteEl) noteEl.textContent = safeCount > 0 ? 'phụ huynh chờ gọi' : 'đã xử lý hết';

  if (tabCountEl) {
    tabCountEl.textContent = String(safeCount);
    if (safeCount > 0) {
      tabCountEl.classList.remove('hidden');
    } else {
      tabCountEl.classList.add('hidden');
    }
  }
}

export async function loadSystemStats() {
  const [statsSettled, teachersSettled, studentsSettled, leadsSettled] = await Promise.allSettled([
    NewsAPI.getSystemStats(),
    TeachersAPI.count(),
    StudentsAPI.count(),
    LeadsAPI.countNew()
  ]);

  const statsRes = statsSettled.status === 'fulfilled' ? statsSettled.value : { data: null, error: statsSettled.reason };
  const teachersRes = teachersSettled.status === 'fulfilled' ? teachersSettled.value : { count: 0, error: teachersSettled.reason };
  const studentsRes = studentsSettled.status === 'fulfilled' ? studentsSettled.value : { count: 0, error: studentsSettled.reason };
  const leadsRes = leadsSettled.status === 'fulfilled' ? leadsSettled.value : { count: 0, error: leadsSettled.reason };

  const teacherCount = Number(teachersRes?.count || 0);
  const studentSuffix = studentsRes?.error ? '' : ` • ${Number(studentsRes?.count || 0)} học sinh`;
  updateLeadCountUI(Number(leadsRes?.count || 0), Boolean(leadsRes?.error));

  const storageTextEl = document.getElementById('storage-text');
  const storageBarEl = document.getElementById('storage-bar');
  const dbTextEl = document.getElementById('db-text');
  const dbBarEl = document.getElementById('db-bar');
  const totalPostsTextEl = document.getElementById('total-posts-text');
  const breakdownEl = document.getElementById('category-breakdown');

  const data = statsRes?.data;
  if (statsRes?.error || !data) {
    if (storageTextEl) storageTextEl.textContent = 'Chưa có dữ liệu';
    if (dbTextEl) dbTextEl.textContent = 'Chưa có dữ liệu';
    if (totalPostsTextEl) totalPostsTextEl.textContent = `— bài • ${teacherCount} giáo viên${studentSuffix}`;
    return;
  }

  const storageMBNum = Number(data.storage_bytes || 0) / (1024 * 1024);
  const storageMB = storageMBNum.toFixed(2);
  const storagePercentNum = Math.min((storageMBNum / 1024) * 100, 100);
  const storagePercent = storagePercentNum.toFixed(1);

  if (storageTextEl) storageTextEl.textContent = `${storageMB} MB / 1024 MB (${storagePercent}%)`;
  if (storageBarEl) {
    storageBarEl.style.width = `${Math.max(storagePercentNum, 2)}%`;
    storageBarEl.className = storagePercentNum > 85
      ? 'bg-red-500 h-full transition-all duration-500'
      : storagePercentNum > 65
        ? 'bg-amber-500 h-full transition-all duration-500'
        : 'bg-emerald-500 h-full transition-all duration-500';
  }

  const dbMBNum = Number(data.db_bytes || 0) / (1024 * 1024);
  const dbMB = dbMBNum.toFixed(2);
  const dbPercentNum = Math.min((dbMBNum / 500) * 100, 100);
  if (dbTextEl) dbTextEl.textContent = `${dbMB} MB / 500 MB`;
  if (dbBarEl) dbBarEl.style.width = `${Math.max(dbPercentNum, 2)}%`;

  if (totalPostsTextEl) {
    totalPostsTextEl.textContent = `${Number(data.total_posts || 0)} bài • ${teacherCount} giáo viên${studentSuffix}`;
  }
  if (breakdownEl) {
    breakdownEl.innerHTML = [
      `<span class="px-2 py-1 bg-amber-50 text-amber-700 rounded-lg">Sự kiện: ${escapeHtml(data.su_kien_count ?? 0)}</span>`,
      `<span class="px-2 py-1 bg-orange-50 text-orange-700 rounded-lg">Khai giảng: ${escapeHtml(data.khai_giang_count ?? 0)}</span>`,
      `<span class="px-2 py-1 bg-blue-50 text-blue-700 rounded-lg">Chia sẻ: ${escapeHtml(data.chia_se_count ?? 0)}</span>`
    ].join('');
  }
}
