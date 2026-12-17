create function public.workshop_vote_summary(use_tests boolean)
returns jsonb language sql stable security invoker set search_path = '' as $$
with ballots as (
 select id, received_at, lower(trim(email)) voter,mode,vote1 a,vote2 b,vote3 c
 from public.workshop_responses where not use_tests and task='vote'
 union all
 select id,received_at,lower(trim(email)),mode,vote1,vote2,vote3
 from public.workshop_tests where use_tests and task='TEST_vote'
), valid as (
 select *,row_number() over(partition by voter order by received_at,id) seq
 from ballots where a between 1 and 13 and b between 1 and 13 and c between 1 and 13 and a<>b and b<>c and a<>c
), grouped as (
 select k, count(*) total,count(*) filter(where seq=1) firsts
 from valid cross join lateral unnest(array[a,b,c]) k group by k
)
select jsonb_build_object(
 'received',(select count(*) from ballots),'valid',count(*),'unique',count(*) filter(where seq=1),
 'onsite',count(*) filter(where mode='實體'),'firstOnsite',count(*) filter(where mode='實體' and seq=1),
 'latest',max(received_at),
 'counts',(select jsonb_agg(coalesce(total,0) order by n) from generate_series(1,13) n left join grouped on n=k),
 'firstCounts',(select jsonb_agg(coalesce(firsts,0) order by n) from generate_series(1,13) n left join grouped on n=k)
) from valid
$$;
revoke all on function public.workshop_vote_summary(boolean) from public, anon, authenticated;
grant execute on function public.workshop_vote_summary(boolean) to service_role;
