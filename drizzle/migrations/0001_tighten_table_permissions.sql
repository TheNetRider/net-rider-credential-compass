revoke all on public.certificates from anon, authenticated;
revoke all on public.certificate_audit_log from anon, authenticated;
revoke all on public.user_roles from anon, authenticated;
revoke all on public.admin_allowlist from anon, authenticated;
revoke all on public.profiles from anon, authenticated;

grant select, insert, update, delete on public.certificates to authenticated;
grant select on public.certificate_audit_log to authenticated;
grant select on public.user_roles to authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

grant all on public.certificates, public.certificate_audit_log, public.user_roles, public.admin_allowlist, public.profiles to service_role;

-- Functions: nothing but single-certificate verification is callable without signing in.
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.next_certificate_number() from public, anon;
revoke execute on function public.certificate_stats() from public, anon;
revoke execute on function public.handle_auth_user() from public, anon, authenticated;
revoke execute on function public.certificates_normalize() from public, anon, authenticated;
revoke execute on function public.certificates_audit() from public, anon, authenticated;
grant execute on function public.verify_certificate(text) to anon, authenticated, service_role;