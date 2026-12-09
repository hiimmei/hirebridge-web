import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import useCatalog from '@/hooks/useCatalog';
import { JOB_LEVELS, WORK_TYPES } from '@/utils/constants';

const SALARY_OPTIONS = [8, 12, 15, 20].map((n) => ({ value: String(n), label: `Từ ${n} triệu` }));

/** values: object các filter hiện tại; onChange(key, value) áp dụng ngay; onReset() xoá hết. */
export default function JobFilters({ values, onChange, onReset }) {
  const { locations, industries, skills } = useCatalog();
  const [keyword, setKeyword] = useState(values.keyword);
  useEffect(() => setKeyword(values.keyword), [values.keyword]);

  return (
    <section aria-label="Bộ lọc việc làm" className="mb-6 space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onChange('keyword', keyword.trim());
        }}
      >
        <Input className="flex-1" aria-label="Từ khoá" placeholder="Tìm theo tên vị trí, ví dụ: Frontend" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
        <Button type="submit"><Search size={16} aria-hidden /> Tìm</Button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Select aria-label="Địa điểm" placeholder="Mọi địa điểm" value={values.location} onChange={(e) => onChange('location', e.target.value)} options={locations.map((l) => ({ value: l, label: l }))} />
        <Select aria-label="Cấp bậc" placeholder="Mọi cấp bậc" value={values.level} onChange={(e) => onChange('level', e.target.value)} options={JOB_LEVELS} />
        <Select aria-label="Hình thức làm việc" placeholder="Mọi hình thức" value={values.workType} onChange={(e) => onChange('workType', e.target.value)} options={WORK_TYPES} />
        <Select aria-label="Mức lương" placeholder="Mọi mức lương" value={values.salaryMin} onChange={(e) => onChange('salaryMin', e.target.value)} options={SALARY_OPTIONS} />
        <Select aria-label="Lương tối đa" placeholder="Không giới hạn lương" value={values.salaryMax} onChange={e=>onChange("salaryMax",e.target.value)} options={[8,12,15,20,30].map(n=>({value:String(n),label:`Đến ${n} triệu`}))}/>
        <Select aria-label="Ngành" placeholder="Mọi ngành" value={values.industryId} onChange={(e) => onChange('industryId', e.target.value)} options={industries.map((i) => ({ value: String(i.id), label: i.name }))} />
        <Select aria-label="Kỹ năng" placeholder="Mọi kỹ năng" value={values.skillId} onChange={(e) => onChange('skillId', e.target.value)} options={skills.map((s) => ({ value: String(s.id), label: s.name }))} />
      </div>
      <button type="button" onClick={onReset} className="text-sm text-brand-700 underline">Xoá bộ lọc</button>
    </section>
  );
}
