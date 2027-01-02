// Sources: docs/architecture/shared-core.md#2-srcsharedapi-nơi-duy-nhất-gọi-mạng--baas; docs/database/schema.md#3-bảng-leads
import { GOOGLE_SCRIPT_URL } from '../config/env.js';
import { supabaseClient, unavailableResult } from './supabase.client.js';

async function syncLeadToGoogleSheets(payload) {
  if (!GOOGLE_SCRIPT_URL || typeof fetch !== 'function') return { ok: false };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false };

  try {
    await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    return { ok: true };
  } catch (err) {
    console.warn('[leads] Không thể đồng bộ lên Google Sheets:', err);
    return { ok: false, error: err };
  }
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

let lastLeadSubmitAt = 0;
let lastLeadPhone = '';
const LEAD_COOLDOWN_MS = 25000;

export const LeadsAPI = {
  async submit({ parentName, parentPhone, program, source }) {
    const now = Date.now();
    const safeName = String(parentName || '').trim();
    const phoneKey = String(parentPhone || '').trim();
    const safeProgram = String(program || 'Đăng ký tư vấn').trim() || 'Đăng ký tư vấn';
    const safeSource = String(source || 'Form Đăng Ký Website').trim() || 'Form Đăng Ký Website';

    if (phoneKey && phoneKey === lastLeadPhone && (now - lastLeadSubmitAt) < LEAD_COOLDOWN_MS) {
      return { data: null, error: null, deduplicated: true };
    }

    const sheetPayload = {
      parentName: safeName,
      parentPhone: phoneKey,
      program: safeProgram,
      source: safeSource
    };

    const [supaRes, sheetRes] = await Promise.all([
      supabaseClient
        ? supabaseClient.from('leads').insert([{
            parent_name: safeName,
            parent_phone: phoneKey,
            program: safeProgram,
            source: safeSource
          }])
        : Promise.resolve(unavailableResult()),
      syncLeadToGoogleSheets(sheetPayload)
    ]);

    if (!supaRes.error || sheetRes.ok) {
      lastLeadSubmitAt = now;
      lastLeadPhone = phoneKey;
      return {
        data: supaRes.data || null,
        error: null,
        syncedGoogleSheets: sheetRes.ok,
        syncedSupabase: !supaRes.error
      };
    }

    return supaRes;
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
    if (!supabaseClient) return unavailableResult({ count: 0 });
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
