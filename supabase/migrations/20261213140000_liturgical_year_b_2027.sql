-- Liturgical Year B (나해): principal KR observances for Advent 2026 leftovers + calendar year 2027.
-- Cross-checked against CBCK Daily Missa URL pattern, CBCK/Wonju 2027 movable feasts,
-- and GCatholic KR 2027. Korean titles only in name_ko (name_en left null for now).
-- Existing Advent/Christmas 2026 rows already seeded are not duplicated.
-- Korean Martyrs solemnity: transferred to Sunday 2027-09-19 (member + common KR practice).

insert into public.liturgical_observances
  (calendar_code, calendar_date, sort_order, name_ko, season_code, color_code, rank_code,
   source_url, verification_status, verified_at)
select 'KR', v.d::date, v.n, v.name, v.season, v.color, v.rank,
       'https://missa.cbck.or.kr/DailyMissa/' || to_char(v.d::date, 'YYYYMMDD'),
       'source_checked', timestamptz '2026-12-13 14:00:00+09'
from (values
  -- Christmas octave leftovers (2026 Advent/Christmas Sundays already present)
  ('2026-12-26', 1, '성 스테파노 첫 순교자 축일', null, 'red', 'feast'),
  ('2026-12-28', 1, '죄 없는 아기 순교자들 축일', null, 'red', 'feast'),

  -- 2027 Christmas Time / Ordinary Time before Lent
  ('2027-01-01', 1, '천주의 성모 마리아 대축일', 'christmas', 'white', 'solemnity'),
  ('2027-01-03', 1, '주님 공현 대축일', 'christmas', 'white', 'solemnity'),
  ('2027-01-10', 1, '주님 세례 축일', 'christmas', 'white', 'feast'),
  ('2027-01-17', 1, '연중 제2주일', 'ordinary', 'green', 'sunday'),
  ('2027-01-24', 1, '연중 제3주일', 'ordinary', 'green', 'sunday'),
  ('2027-01-25', 1, '성 바오로 사도의 회심 축일', null, 'white', 'feast'),
  ('2027-01-31', 1, '연중 제4주일', 'ordinary', 'green', 'sunday'),
  ('2027-02-02', 1, '주님 봉헌 축일', null, 'white', 'feast'),
  ('2027-02-07', 1, '연중 제5주일', 'ordinary', 'green', 'sunday'),

  -- Lent / Triduum / Easter
  ('2027-02-10', 1, '재의 수요일', 'lent', 'violet', 'weekday'),
  ('2027-02-14', 1, '사순 제1주일', 'lent', 'violet', 'sunday'),
  ('2027-02-21', 1, '사순 제2주일', 'lent', 'violet', 'sunday'),
  ('2027-02-28', 1, '사순 제3주일', 'lent', 'violet', 'sunday'),
  ('2027-03-07', 1, '사순 제4주일', 'lent', 'violet', 'sunday'),
  ('2027-03-14', 1, '사순 제5주일', 'lent', 'violet', 'sunday'),
  ('2027-03-19', 1, '복되신 동정 마리아의 배필 성 요셉 대축일', null, 'white', 'solemnity'),
  ('2027-03-21', 1, '주님 수난 성지 주일', 'lent', 'red', 'sunday'),
  ('2027-03-25', 1, '주님 만찬 성목요일', 'lent', 'white', 'solemnity'),
  ('2027-03-26', 1, '주님 수난 성금요일', 'lent', 'red', 'solemnity'),
  ('2027-03-27', 1, '성토요일', 'lent', 'white', 'weekday'),
  ('2027-03-27', 2, '파스카 성야', 'easter', 'white', 'solemnity'),
  ('2027-03-28', 1, '주님 부활 대축일', 'easter', 'white', 'solemnity'),
  ('2027-04-04', 1, '부활 제2주일', 'easter', 'white', 'sunday'),
  ('2027-04-11', 1, '부활 제3주일', 'easter', 'white', 'sunday'),
  ('2027-04-18', 1, '부활 제4주일', 'easter', 'white', 'sunday'),
  ('2027-04-25', 1, '부활 제5주일', 'easter', 'white', 'sunday'),
  ('2027-05-02', 1, '부활 제6주일', 'easter', 'white', 'sunday'),
  ('2027-05-09', 1, '주님 승천 대축일', 'easter', 'white', 'solemnity'),
  ('2027-05-16', 1, '성령 강림 대축일', 'easter', 'red', 'solemnity'),

  -- After Pentecost
  ('2027-05-23', 1, '지극히 거룩하신 삼위일체 대축일', null, 'white', 'solemnity'),
  ('2027-05-30', 1, '지극히 거룩하신 그리스도의 성체 성혈 대축일', null, 'white', 'solemnity'),
  ('2027-06-04', 1, '지극히 거룩하신 예수 성심 대축일', null, 'white', 'solemnity'),
  ('2027-06-06', 1, '연중 제10주일', 'ordinary', 'green', 'sunday'),
  ('2027-06-13', 1, '연중 제11주일', 'ordinary', 'green', 'sunday'),
  ('2027-06-20', 1, '연중 제12주일', 'ordinary', 'green', 'sunday'),
  ('2027-06-27', 1, '연중 제13주일', 'ordinary', 'green', 'sunday'),
  ('2027-07-04', 1, '연중 제14주일', 'ordinary', 'green', 'sunday'),
  ('2027-07-05', 1, '한국 성직자들의 수호자 성 김대건 안드레아 사제 순교자', null, 'red', 'feast'),
  ('2027-07-11', 1, '연중 제15주일', 'ordinary', 'green', 'sunday'),
  ('2027-07-18', 1, '연중 제16주일', 'ordinary', 'green', 'sunday'),
  ('2027-07-25', 1, '연중 제17주일', 'ordinary', 'green', 'sunday'),
  ('2027-08-01', 1, '연중 제18주일', 'ordinary', 'green', 'sunday'),
  ('2027-08-08', 1, '연중 제19주일', 'ordinary', 'green', 'sunday'),
  ('2027-08-15', 1, '성모 승천 대축일', null, 'white', 'solemnity'),
  ('2027-08-22', 1, '연중 제21주일', 'ordinary', 'green', 'sunday'),
  ('2027-08-29', 1, '연중 제22주일', 'ordinary', 'green', 'sunday'),
  ('2027-09-05', 1, '연중 제23주일', 'ordinary', 'green', 'sunday'),
  ('2027-09-12', 1, '연중 제24주일', 'ordinary', 'green', 'sunday'),
  -- 9월 20일 대축일 → 2027년 경축 이동 9월 19일(주일)
  ('2027-09-19', 1, '성 김대건 안드레아 사제와 성 정하상 바오로와 동료 순교자들 대축일', null, 'red', 'solemnity'),
  ('2027-09-26', 1, '연중 제26주일', 'ordinary', 'green', 'sunday'),
  ('2027-10-03', 1, '연중 제27주일', 'ordinary', 'green', 'sunday'),
  ('2027-10-10', 1, '연중 제28주일', 'ordinary', 'green', 'sunday'),
  ('2027-10-17', 1, '연중 제29주일', 'ordinary', 'green', 'sunday'),
  ('2027-10-24', 1, '연중 제30주일', 'ordinary', 'green', 'sunday'),
  ('2027-10-31', 1, '연중 제31주일', 'ordinary', 'green', 'sunday'),
  ('2027-11-01', 1, '모든 성인 대축일', null, 'white', 'solemnity'),
  ('2027-11-02', 1, '죽은 모든 이를 기억하는 위령의 날', null, 'violet', 'weekday'),
  ('2027-11-07', 1, '연중 제32주일', 'ordinary', 'green', 'sunday'),
  ('2027-11-09', 1, '라테라노 대성전 봉헌 축일', null, 'white', 'feast'),
  ('2027-11-14', 1, '연중 제33주일', 'ordinary', 'green', 'sunday'),
  ('2027-11-21', 1, '온 누리의 임금이신 우리 주 예수 그리스도 왕 대축일', null, 'white', 'solemnity')
) as v(d, n, name, season, color, rank)
where not exists (
  select 1
    from public.liturgical_observances o
   where o.calendar_code = 'KR'
     and o.calendar_date = v.d::date
     and o.sort_order = v.n
);
