// Sources: docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas; docs/database/schema.md#3-bảng-leads
import { supabaseClient } from './supabase.client.js';

function unavailableResult() {
  return {
    data: null,
    error: new Error('Chưa cấu hình kết nối Supabase (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).')
  };
}

function escapeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  // Neutralize spreadsheet formula injection before RFC-4180 quoting
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const LEAD_CSV_HEADERS = [
  'ID',
  'Họ tên phụ huynh',
  'Số điện thoại',
  'Chương trình quan tâm',
  'Nguồn',
  'Trạng thái',
  'Ghi chú',
  'Ngày đăng ký'
];

export const LeadsAPI = {
  async submit({ parentName, parentPhone, program, source }) {
    if (!supabaseClient) return unavailableResult();

    return await supabaseClient
      .from('leads')
      .insert([{
        parent_name: String(parentName || '').trim(),
        parent_phone: String(parentPhone || '').trim(),
        program: String(program || 'Đăng ký tư vấn').trim() || 'Đăng ký tư vấn',
        source: String(source || 'Form Đăng Ký Website').trim() || 'Form Đăng Ký Website'
      }]);
  },

  async getAll(status = 'all') {
    if (!supabaseClient) return unavailableResult();

    let query = supabaseClient
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }
    return await query;
  },

  async countNew() {
    if (!supabaseClient) return { count: 0, ...unavailableResult() };
    return await supabaseClient
      .from('leads')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'new');
  },

  async updateStatus(id, { status, note }) {
    if (!supabaseClient) return unavailableResult();
    const patch = {};
    if (status !== undefined) patch.status = status;
    if (note !== undefined) patch.note = note;
    return await supabaseClient.from('leads').update(patch).eq('id', id);
  },

  async remove(id) {
    if (!supabaseClient) return unavailableResult();
    return await supabaseClient.from('leads').delete().eq('id', id);
  },

  /**
   * Generate an RFC-4180 escaped CSV prefixed with a UTF-8 BOM for Vietnamese Excel compatibility.
   */
  toCsv(rows = []) {
    const headerLine = LEAD_CSV_HEADERS.map(escapeCsvCell).join(',');
    const bodyLines = (Array.isArray(rows) ? rows : []).map((row) => [
      row?.id ?? '',
      row?.parent_name ?? '',
      row?.parent_phone ?? '',
      row?.program ?? '',
      row?.source ?? '',
      row?.status ?? '',
      row?.note ?? '',
      row?.created_at ?? ''
    ].map(escapeCsvCell).join(','));

    return `\uFEFF${[headerLine, ...bodyLines].join('\r\n')}`;
  }
};
