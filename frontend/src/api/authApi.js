import client from './client';
import { USE_MOCK, mockDelay } from '@/mocks/utils';

const MOCK_ROLES = ['candidate', 'employer', 'consultant', 'admin'];

export async function login({ email, password }) {
  if (USE_MOCK) {
    await mockDelay();
    const role = MOCK_ROLES.find((r) => email.toLowerCase().startsWith(r));
    if (!role) throw { status: 401, message: 'Mock: dùng email bắt đầu bằng candidate / employer / consultant / admin', errors: {} };
    return { token: 'mock-token', user: { id: 1, email, fullName: `Mock ${role}`, role, status: 'active' } };
  }
  const res = await client.post('/auth/login', { email, password });
  return res.data.data;
}

export async function register(payload) {
  if (USE_MOCK) {
    await mockDelay();
    return { token: 'mock-token', user: { id: 2, email: payload.email, fullName: payload.fullName, role: payload.role, status: 'active' } };
  }
  const res = await client.post('/auth/register', {email:payload.email,password:payload.password,full_name:payload.fullName,role:payload.role.toUpperCase()});
  return res.data.data;
}
