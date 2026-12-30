# Mahesh Jewellers

Use Node 24. Run npm start in this folder and open http://127.0.0.1:3002. The shop starts in preview mode. Sign in at /admin with the local key in data/admin-key.txt. Keep it private. Run npm test for isolated tests and npm run backup for a checked SQLite snapshot in data/backups. Keep a private copy off the computer.

## Managing orders

Open the dashboard and refresh it to see enquiries and orders. For a cash order, confirm, dispatch, then record payment only after receiving the full amount and mark delivered. Customers can use Track Order with the complete order ID and phone number. Cancel unpaid preview orders before setting real quantities. The initial 10 sample units per design are shared by both finishes.

When ready, update prices, stock, address, WhatsApp including country code, hours, shipping in rupees and optional HTTPS links. Verify the product images, materials, delivery and refund terms before enabling live orders. Replace illustrative images and descriptions in the project with your actual catalogue.

## Optional later setup

For Razorpay set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET privately in .env and restart with npm start. Never share this file. Use an isolated database with test credentials for provider testing. With live ordering enabled choose online payment, confirm the order in admin, create a payment link, and open Track Order as the customer. The server checks active links about once a minute and on tracking. Use Verify payment for a manual refresh. Check provider records after timeouts. Manage refunds and link cancellations with the provider.

For deployment use one Node 24 instance with HTTPS, persistent storage mounted at DATA_DIR, a private random ADMIN_KEY of 32 or more characters, HOST=0.0.0.0 and the hosting port in PORT. A Dockerfile is included. Configure request limits at the proxy, test backups and restore, and check customer policies before launch. Never upload local data, credentials or test orders to the public site.

## Vercel production

Use Node 24, a dedicated hosted PostgreSQL database with a pooled DATABASE_URL and a separate random ADMIN_KEY of at least 32 characters. Set secrets in Vercel before building. Keep previews isolated from production data. The first API request creates tables and seeds sample products. No local SQLite records or keys are uploaded. Configure backups at the database provider. Payment status is refreshed on tracking or manual verification on Vercel. Set both Razorpay keys privately for online payments. Test /api/catalog, /admin and checkout before enabling live orders.
