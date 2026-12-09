import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {useAuth} from '@/auth/AuthContext';
import {listSaved,unsaveJob} from '@/api/candidateApi';
import {USE_MOCK} from '@/mocks/utils';
import PageHeader from '@/components/ui/PageHeader';
import ErrorMessage from '@/components/ui/ErrorMessage';
import Spinner from '@/components/ui/Spinner';
import Button from '@/components/ui/Button';
import JobCard from '../components/JobCard';
export default function SavedJobsPage(){const {user}=useAuth();const qc=useQueryClient();const key=['saved-jobs',user.email];const q=useQuery({queryKey:key,queryFn:()=>listSaved(user),enabled:USE_MOCK});const m=useMutation({mutationFn:id=>unsaveJob(user,id),onSuccess:()=>qc.invalidateQueries({queryKey:key})});return <div><PageHeader title="Việc đã lưu" subtitle={USE_MOCK?'Demo Phase 2':'Chưa có API Phase 2'}/>{!USE_MOCK?<p>Chức năng lưu việc làm chưa được kết nối.</p>:<>{q.isLoading&&<Spinner/>}<ErrorMessage error={q.error||m.error}/>{q.data?.length===0&&<p>Chưa lưu việc làm nào.</p>}<div className="space-y-4">{q.data?.map(j=><div key={j.id}><JobCard job={j}/><Button disabled={m.isPending} variant="secondary" onClick={()=>m.mutate(j.id)}>Bỏ lưu</Button></div>)}</div></>}</div>}
