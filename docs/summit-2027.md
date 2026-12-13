# CIYES Summit 2027

## Staging and launch

1. Apply the Summit migration after the existing event ticket migrations, before starting the new API. The migration adds columns used by all ticket reads. It creates an upcoming event with no confirmed dates or venue.
2. Set SUMMIT_MANAGER_KEY to a dedicated random manager credential, distinct from EVENT_TICKETS_ACCESS_KEY. Set CRON_SECRET and EVENT_TICKETS_BASE_URL to the scheduler secret and canonical HTTPS origin respectively. Use the existing Supabase server credentials, SMTP settings and EVENT_TICKETS_CAMPAY_* credentials. Test on an isolated database and demo merchant account first. Use XAF and MOMO,CARD. Do not use demo credentials for real orders.
3. Configure the Supabase Vault entries named in scripts/summit-reconcile.sql and run that script on the target database with pg_cron and pg_net enabled. Check the scheduled HTTP response for errors. Each invocation handles ten outstanding orders, oldest update first. Monitor unverified orders and email failures. Confirm a paid order produces one PDF and email even if the buyer closes the tab.
4. Verify both languages with a test inbox. Scan the PDF and the phone QR using /tickets/check-in with staff credentials. Confirm the archive, existing nominee passes, historical payments and donations still work in staging before releasing.

## Manager instructions

Open /admin/ciyes-tickets and enter the manager key. Load the settings. Early registration is enabled with dates and venue pending. Enter both confirmed dates in Cameroon time and the venue together before check-in. Notify existing buyers and provide updated passes. Do not change dates or venue after sales without contacting all delegates and reissuing updated information. Select late when the early period ends. Use the individual checkboxes to close or reopen either tier. Select closed to stop all new orders. Refresh before making decisions and reload after a concurrent change.

Counts reflect orders, including abandoned pending links. Existing links may still be paid at their original price. Leave room for those delegates when closing a tier. This is manual inventory control. Review pending orders with the payment provider before releasing seats.

The buyer receives a named PDF by email. Panache sends each paid delegate their tier-specific flyer and community invitation separately. Certificates and physical benefits are handled by the event team. Use the same QR for both days. Each day allows one admission. Staff need an online connection. Check the day and previous admission status before admitting anyone.

For a missing email, keep the transaction reference and use the confirmation page to download the pass. Check SMTP delivery and the scheduled retry job before requesting another payment. Never share QR tokens or staff credentials publicly.
