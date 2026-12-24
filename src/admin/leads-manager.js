// Sources: docs/02_REQUIREMENTS.md#FR-012; docs/architecture/admin-modules.md#1-danh-sách-module-dự-kiến-srcadmin; docs/database/schema.md#3-bảng-leads
import { LeadsAPI } from '../shared/api/leads.api.js';
import { formatEventDateTime } from '../shared/utils/date.js';
import { escapeAttr, escapeHtml } from '../shared/utils/dom.js';

const LEAD_STATUS_META = {
  new: { label: 'Mới đăng ký', badge: 'bg-orange-100 text-orange-800' },
  contacted: { label: 'Đã liên hệ', badge: 'bg-blue-100 text-blue-800' },
  enrolled: { label: 'Đã ghi danh', badge: 'bg-emerald-100 text-emerald-800' }
};

let cachedLeads = [];
let onLeadsChangedCallback = null;
let listenersBound = false;

function isMissingTableError(error) {
  if (!error) return false;
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    /relation .* does not exist|could not find the table/i.test(error.message || '')
  );
}

function setBanner(message = '', isError = false) {
  const banner = document.getElementById('leads-status-banner');
  if (!banner) return;
  if (!message) {
    banner.classList.add('hidden');
    banner.textContent = '';
    return;
  }
  banner.textContent = message;
  banner.className = isError
    ? 'mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800'
    : 'mb-4 p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900';
}

function renderStatusOptions(selectedStatus) {
  const options = [
    { value: 'new', label: 'Mới đăng ký' },
    { value: 'contacted', label: 'Đã liên hệ' },
    { value: 'enrolled', label: 'Đã ghi danh' }
  ];
  return options
    .map((opt) => `<option value="${opt.value}"${opt.value === selectedStatus ? ' selected' : ''}>${opt.label}</option>`)
    .join('');
}

export async function loadLeadsAdmin() {
  const listEl = document.getElementById('leads-admin-list');
  if (!listEl) return;

  const filterStatus = document.getElementById('filter-lead-status')?.value || 'all';
  const { data, error } = await LeadsAPI.getAll(filterStatus);

  if (error) {
    cachedLeads = [];
    if (isMissingTableError(error)) {
      setBanner(
        'Bảng leads chưa tồn tại trên cơ sở dữ liệu Supabase hiện tại. Vui lòng chạy migration trong backend/schema.sql để bật CRM quản lý phụ huynh đăng ký.',
        false
      );
      listEl.innerHTML = '<p class="text-sm text-slate-400 text-center py-8">Chưa có bảng <code>leads</code> trên Supabase.</p>';
    } else {
      setBanner(`Không thể tải danh sách Leads: ${error.message}`, true);
      listEl.innerHTML = `<p class="text-sm text-red-500 text-center py-6">Lỗi: ${escapeHtml(error.message)}</p>`;
    }
    return;
  }

  setBanner('');
  cachedLeads = Array.isArray(data) ? data : [];

  if (cachedLeads.length === 0) {
    listEl.innerHTML = '<p class="text-sm text-slate-400 text-center py-8">Chưa có phụ huynh đăng ký nào trong mục này.</p>';
    return;
  }

  listEl.innerHTML = cachedLeads.map((lead) => {
    const statusKey = lead.status || 'new';
    const meta = LEAD_STATUS_META[statusKey] || LEAD_STATUS_META.new;
    const safeId = escapeAttr(lead.id);
    const phoneDigits = String(lead.parent_phone || '').replace(/[^\d+]/g, '');
    const createdStr = formatEventDateTime(lead.created_at) || '—';

    return `
      <div class="p-4 rounded-xl border border-slate-200 hover:border-amber-300 transition space-y-3" data-lead-row="${safeId}">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap mb-1">
              <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full ${meta.badge}" data-lead-badge="${safeId}">${escapeHtml(meta.label)}</span>
              <span class="text-xs px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 font-medium">${escapeHtml(lead.source || 'Website')}</span>
              <span class="text-xs text-slate-400"><i class="fa-regular fa-clock mr-1"></i>${escapeHtml(createdStr)}</span>
            </div>
            <h3 class="font-bold text-slate-800 text-sm">${escapeHtml(lead.parent_name || 'Phụ huynh')}</h3>
            <p class="text-xs text-slate-600 mt-0.5">
              <a href="tel:${escapeAttr(phoneDigits)}" class="font-semibold text-amber-700 hover:underline">
                <i class="fa-solid fa-phone mr-1"></i>${escapeHtml(lead.parent_phone)}
              </a>
              <span class="mx-2 text-slate-300">•</span>
              <span>Chương trình: <strong>${escapeHtml(lead.program || 'Đăng ký tư vấn')}</strong></span>
            </p>
          </div>
          <button type="button" data-lead-action="delete" data-lead-id="${safeId}" title="Xóa lead này"
            class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer shrink-0">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center pt-2 border-t border-slate-100">
          <div class="sm:col-span-3">
            <label class="sr-only" for="lead-status-${safeId}">Trạng thái</label>
            <select id="lead-status-${safeId}" data-lead-field="status"
              class="w-full px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-amber-400 outline-none">
              ${renderStatusOptions(statusKey)}
            </select>
          </div>
          <div class="sm:col-span-7">
            <label class="sr-only" for="lead-note-${safeId}">Ghi chú chăm sóc</label>
            <input type="text" id="lead-note-${safeId}" data-lead-field="note" value="${escapeAttr(lead.note || '')}"
              placeholder="Ghi chú tư vấn (VD: đã gọi hẹn test đầu vào thứ 7...)"
              class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-400 outline-none" />
          </div>
          <div class="sm:col-span-2 flex justify-end">
            <button type="button" data-lead-action="save" data-lead-id="${safeId}"
              class="w-full sm:w-auto px-3.5 py-2 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-600 text-white transition cursor-pointer">
              <i class="fa-solid fa-floppy-disk mr-1"></i> Lưu
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function saveLeadRow(id, triggerBtn) {
  const row = triggerBtn.closest('[data-lead-row]');
  if (!row) return;

  const statusSelect = row.querySelector('[data-lead-field="status"]');
  const noteInput = row.querySelector('[data-lead-field="note"]');
  const nextStatus = statusSelect?.value || 'new';
  const nextNote = (noteInput?.value || '').trim();

  triggerBtn.disabled = true;
  triggerBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';

  try {
    const { error } = await LeadsAPI.updateStatus(id, { status: nextStatus, note: nextNote });
    if (error) throw error;

    const target = cachedLeads.find((item) => String(item.id) === String(id));
    if (target) {
      target.status = nextStatus;
      target.note = nextNote;
    }

    const badge = row.querySelector('[data-lead-badge]');
    const meta = LEAD_STATUS_META[nextStatus] || LEAD_STATUS_META.new;
    if (badge) {
      badge.textContent = meta.label;
      badge.className = `text-xs font-semibold px-2.5 py-0.5 rounded-full ${meta.badge}`;
    }

    if (onLeadsChangedCallback) onLeadsChangedCallback();

    const filterStatus = document.getElementById('filter-lead-status')?.value || 'all';
    if (filterStatus !== 'all' && filterStatus !== nextStatus) {
      await loadLeadsAdmin();
      return;
    }

    triggerBtn.innerHTML = '<i class="fa-solid fa-check mr-1"></i> Đã lưu';
    setTimeout(() => {
      if (triggerBtn.isConnected) {
        triggerBtn.innerHTML = '<i class="fa-solid fa-floppy-disk mr-1"></i> Lưu';
        triggerBtn.disabled = false;
      }
    }, 1000);
  } catch (err) {
    alert('Không thể cập nhật lead: ' + (err?.message || err));
    triggerBtn.innerHTML = '<i class="fa-solid fa-floppy-disk mr-1"></i> Lưu';
    triggerBtn.disabled = false;
  }
}

async function deleteLead(id) {
  if (!confirm('Bạn có chắc chắn muốn xóa bản ghi lead này?')) return;
  const { error } = await LeadsAPI.remove(id);
  if (error) {
    alert('Không thể xóa lead: ' + error.message);
    return;
  }
  if (onLeadsChangedCallback) onLeadsChangedCallback();
  await loadLeadsAdmin();
}

function exportLeadsCsv() {
  if (!cachedLeads.length) {
    alert('Không có dữ liệu lead để xuất CSV.');
    return;
  }
  const csv = LeadsAPI.toCsv(cachedLeads);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `leads-trungtam-abc-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function initLeadsManager({ onLeadsChanged } = {}) {
  onLeadsChangedCallback = typeof onLeadsChanged === 'function' ? onLeadsChanged : null;
  if (listenersBound) return;
  listenersBound = true;

  document.getElementById('filter-lead-status')?.addEventListener('change', loadLeadsAdmin);
  document.getElementById('btn-export-leads-csv')?.addEventListener('click', exportLeadsCsv);

  document.getElementById('leads-admin-list')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-lead-action]');
    if (!btn) return;
    const action = btn.dataset.leadAction;
    const leadId = btn.dataset.leadId;
    if (!leadId) return;

    if (action === 'save') {
      saveLeadRow(leadId, btn);
    } else if (action === 'delete') {
      deleteLead(leadId);
    }
  });
}
