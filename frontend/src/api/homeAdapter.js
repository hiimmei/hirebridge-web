// Translate the actual Phase 1 backend contract into existing UI fields.
export function normalizeCompany(c) {
  if (!c) return null;
  return {...c, industryId: c.industry_id ?? c.industryId, logoUrl: c.logo_url ?? c.logoUrl,
    verifiedStatus: c.verify_status === 'APPROVED' ? 'verified' : c.verify_status?.toLowerCase() ?? c.verifiedStatus,
    verified: c.verify_status === 'APPROVED' || c.verified === true};
}
export function normalizeJob(j) {
  return {...j, companyId: j.company_id ?? j.companyId, industryId: j.industry_id ?? j.industryId,
    salaryMin: j.salary_min ?? j.salaryMin, salaryMax: j.salary_max ?? j.salaryMax,
    workType: (j.work_type ?? j.workType)?.toLowerCase(), level: j.level?.toLowerCase(),
    status: j.status?.toLowerCase(), createdAt: j.created_at ?? j.createdAt,
    company: normalizeCompany(j.company), skills: (Array.isArray(j.skills) ? j.skills : []).map((s,i) => typeof s === 'string' ? {id:i,name:s,isRequired:false} : {...s,id:s.id ?? i,isRequired:s.isRequired ?? s.is_required ?? false})};
}
