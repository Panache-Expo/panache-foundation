-- Run only on the intended deployment after provisioning Vault secrets.
-- Requires pg_cron, pg_net and Vault. The URL secret holds the HTTPS site origin.
select cron.schedule('ciyes-summit-reconcile','*/5 * * * *',$job$
 select net.http_get(
 url := (select decrypted_secret from vault.decrypted_secrets where name='summit_origin') || '/api/event-tickets?action=reconcileSummit',
 headers := jsonb_build_object('Authorization','Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name='summit_cron_secret')),
 timeout_milliseconds := 30000
 );
$job$);
