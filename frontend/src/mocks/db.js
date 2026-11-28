import { MOCK_JOBS } from './jobs';
import { MOCK_COMPANIES } from './companies';

// "Database" giả lưu trong localStorage để reload trang không mất dữ liệu khi demo.
const KEY = 'hb_mock_db_v1';
export const MY_COMPANY_ID = 1; // công ty của employer@test.com

const seed = () => JSON.parse(JSON.stringify({ jobs: MOCK_JOBS, companies: MOCK_COMPANIES }));
let db;
try {
  db = JSON.parse(localStorage.getItem(KEY)) || seed();
} catch {
  db = seed();
}

export const getDb = () => db;
export const saveDb = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    /* bỏ qua */
  }
};
export const resetDb = () => {
  db = seed();
  saveDb();
};
export const fail = (status, message, errors = {}) => {
  throw { status, message, errors };
};
