import { USE_MOCK } from '@/mocks/utils';
import { useQuery } from '@tanstack/react-query';
import { listJobs } from '@/api/jobApi';
import JobCard from '@/features/jobs/components/JobCard';
import ErrorMessage from '@/components/ui/ErrorMessage';
import Spinner from '@/components/ui/Spinner';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BadgeCheck, Banknote, Gauge, MessageSquareReply, Route, UserCheck } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

const USPS = [
  { icon: BadgeCheck, title: 'Hồ sơ xác thực kỹ năng', text: 'Bài test và dự án thật, không chỉ CV tự khai.' },
  { icon: MessageSquareReply, title: 'Nhà tuyển dụng phải phản hồi', text: 'Có Response SLA và điểm Responsiveness công khai.' },
  { icon: Gauge, title: 'Match Score có giải thích', text: 'Biết vì sao phù hợp và còn thiếu kỹ năng nào.' },
  { icon: UserCheck, title: 'Consultant đồng hành', text: 'Chuyên viên tư vấn CV, kiểm duyệt và giới thiệu ứng viên.' },
  { icon: Banknote, title: 'Lương minh bạch', text: 'Mọi tin tuyển dụng bắt buộc hiển thị khoảng lương.' },
  { icon: Route, title: 'Lộ trình lấp kỹ năng', text: 'Gợi ý bài đánh giá và tài nguyên học cho vị trí mục tiêu.' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const latest = useQuery({queryKey:['home-latest'],queryFn:()=>listJobs({page:1,pageSize:6})});

  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-gradient-to-br from-brand-700 to-brand-500 px-6 py-14 text-center text-white">
        <h1 className="text-3xl font-bold sm:text-4xl">Việc làm đầu tiên, có người đồng hành</h1>
        <p className="mx-auto mt-3 max-w-2xl text-brand-100">
          HireBridge là agency tuyển dụng số cho sinh viên mới ra trường, intern và junior. Chúng tôi không bán sự chú ý, chúng tôi bán kết quả có việc làm.
        </p>
        <form
          className="mx-auto mt-6 flex max-w-xl gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/jobs${keyword.trim() ? `?keyword=${encodeURIComponent(keyword.trim())}` : ''}`);
          }}
        >
          <Input disabled={!USE_MOCK} className="flex-1 text-slate-900" aria-label="Từ khoá" placeholder="Bạn muốn làm vị trí gì?" value={keyword} onChange={(e) => setKeyword(e.target.value)} />
          <Button type="submit" variant="secondary">{USE_MOCK ? "Tìm việc" : "Xem việc làm"}</Button>
        </form>
      </section>

      <section><h2 className="mb-4 text-2xl font-semibold">Việc làm mới nhất</h2>{latest.isLoading && <Spinner />}{latest.isError && <ErrorMessage error={latest.error} onRetry={latest.refetch}/>}<div className="grid gap-4 md:grid-cols-2">{latest.data?.items.map(job=><JobCard key={job.id} job={job}/>)}</div>{latest.data?.items.length===0 && <p>Chưa có việc làm.</p>}</section>
      <section>
        <h2 className="mb-1 text-center text-2xl font-semibold">Vì sao HireBridge, không phải LinkedIn?</h2>
        <p className="mb-6 text-center text-sm text-slate-500">Không có social feed, chỉ tập trung vào tuyển dụng.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {USPS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-slate-200 bg-white p-5">
              <Icon className="text-brand-600" aria-hidden />
              <h3 className="mt-3 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
