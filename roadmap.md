# ACTES import

- [x] Confirm permission and inspect the source repository safely.
- [x] Connect Lovable Cloud and preserve destination-generated configuration.
- [x] Import application screens, routes, media, tests, and required packages.
- [x] Restore the application schema through Lovable Cloud migrations.
- [x] Filter all 29 supplied CSV tables and restore core pricing, settings, team, bot text, station, and representative telemetry data.
- [x] Configure internal session secrets and protected-area passwords securely.
- [x] Verify dashboard sign-in, the 4500 kWh commercial quote path, quote creation, PDF preview, station rendering, and public endpoint protection.
- [x] Run the repository checks: 148 test files and 916 tests pass; latest build check passes.
- [ ] Restore the remaining historical records when the owner supplies the official full Cloud export.
- [ ] Migrate login accounts and private storage when the owner supplies those separate exports.
- [ ] Verify live monitoring, SMS, n8n/WhatsApp, Firebase, and backup connections after the owner chooses and securely supplies credentials.
- [ ] Publish before any live bot or short-link cutover; do not change the existing live bot during import.
