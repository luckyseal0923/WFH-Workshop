alter table public.workshop_tests
  drop constraint workshop_tests_national_id_check,
  add constraint workshop_tests_national_id_format
  check (national_id is null or (task in ('TEST_amIn','TEST_amOut','TEST_pmIn','TEST_pmOut') and national_id ~ '^[A-Za-z][12][0-9]{8}$'));
