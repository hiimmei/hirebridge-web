import {useQuery} from '@tanstack/react-query';
import {Link} from 'react-router-dom';
import {useAuth} from '@/auth/AuthContext';
import {getProfile,completeness} from '@/api/candidateApi';
import PageHeader from '@/components/ui/PageHeader';
import Spinner from '@/components/ui/Spinner';
import ErrorMessage from '@/components/ui/ErrorMessage';
export default function CandidateDashboardPage(){const {user}=useAuth();const q=useQuery({queryKey:['candidate-profile',user.email],queryFn:()=>getProfile(user)});return <div><PageHeader title="Tổng quan ứng viên" subtitle="Quản lý hồ sơ và tìm cơ hội nghề nghiệp"/>{q.isLoading?<Spinner/>:q.isError?<ErrorMessage error={q.error} onRetry={q.refetch}/>:<div className="grid gap-4 sm:grid-cols-2"><section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">Xin chào, {q.data.full_name}</h2><p className="my-3">Hoàn thiện hồ sơ (ước tính): {completeness(q.data)}%</p><progress className="w-full" max="100" value={completeness(q.data)}/><Link className="mt-3 block text-brand-700 underline" to="/candidate/profile">Cập nhật hồ sơ</Link></section><section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold">Cơ hội nghề nghiệp</h2><Link className="mt-3 block text-brand-700 underline" to="/jobs">Khám phá việc làm</Link><Link className="mt-3 block text-brand-700 underline" to="/candidate/saved">Việc đã lưu</Link></section></div>}</div>}
