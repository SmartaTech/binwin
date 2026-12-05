Partner form -> Google Sheet (opens in Excel)
==============================================
Works from GitHub Pages: no server needed. Each submission becomes a new row in a Google
Sheet, and (optionally) an email is sent to your team. Download it as Excel any time:
Sheet > File > Download > Microsoft Excel (.xlsx).

SETUP (about 10 minutes)
1. Go to https://sheets.google.com and create a blank sheet named "BinWin Partner Inquiries".
2. Menu: Extensions > Apps Script. Delete the sample code and paste ALL of apps-script/Code.gs.
3. At the top of the code set NOTIFY_EMAIL (or "" if you do not want emails). Save (Ctrl+S).
4. Deploy > New deployment > gear icon > Web app:
     Execute as:      Me
     Who has access:  Anyone
   Click Deploy and approve the permission prompts
   (Advanced > "Go to project (unsafe)" is normal for your own script).
5. Copy the "Web app URL" (ends with /exec).
6. Paste it into assets/javascript/partner-form.js as APPS_SCRIPT_URL and publish the site.
7. Test: submit the form on get-involved.html. A new row appears in the "Partner Inquiries" tab.

IMPORTANT
- If you edit Code.gs later: Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy.
  The URL stays the same.
- Anyone who knows the web app URL can post to it. The script validates input, ignores bots (honeypot)
  and neutralises spreadsheet formulas. Keep the sheet itself private (do not share it publicly).
- Google limits emails per day (about 100 for free Gmail accounts): fine for a partner form.
