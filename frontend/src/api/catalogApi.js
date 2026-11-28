import client from './client';
import { USE_MOCK, mockDelay } from '@/mocks/utils';
import { LOCATIONS, INDUSTRIES, SKILLS } from '@/mocks/catalog';

/** -> { locations: string[], industries: [{id,name}], skills: [{id,name}] } */
export async function getCatalog() {
  if (USE_MOCK) {
    await mockDelay(150);
    return { locations: LOCATIONS, industries: INDUSTRIES, skills: SKILLS };
  }
  const res = await client.get('/catalog');
  return res.data.data;
}
