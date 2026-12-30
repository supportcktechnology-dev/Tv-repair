# Set up booking submissions in Google Sheets

1. Open [a new Google Sheet](https://sheets.new) in your business account. Name it CK Technology Bookings. Keep sharing restricted to the staff handling visits.
2. In that spreadsheet, choose **Extensions → Apps Script**. Use a separate project from the Google reviews script. Replace the default Code.gs contents with [this Code.gs](Code.gs) and save.
3. Select **setupBookings** at the top and click **Run**. Review and authorize the spreadsheet permissions. Check that the **CK Service Requests** tab appears. It has eight columns for time received, reference, name, phone, address, problem, size and brand. Keep the tab and headers unchanged.
4. Choose **Deploy → New deployment → Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone** so customers can submit without signing in. Click **Deploy**. This makes the submission URL public. It does not share the spreadsheet. If Anyone is unavailable, ask your Google Workspace administrator about anonymous web apps. Do not make the sheet public.
5. Copy the web app URL ending in /exec, not the spreadsheet URL or the /dev test link. Send that URL to Codex to finish connecting the site, or paste it into the empty data-booking-url attribute of the service-form in index.html. Example:

   `<form id="service-form" data-booking-url="https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec" method="post">`

6. Publish the updated files. If your site uses a Content Security Policy, allow connections to https://script.google.com and https://script.googleusercontent.com.
7. In a signed-out browser, fill the form with test details. Submit once. Check that WhatsApp opens and the sheet has exactly one matching request ID. Close the draft without sending. Confirm the website shows “Request recorded”. Opening the /exec URL directly is not a submission test because the script accepts POST only.

**How it works**  
The website starts the sheet submission and opens WhatsApp on the same tap. Customers still tap Send inside WhatsApp. The sheet records an enquiry even if the customer closes the draft. A row does not confirm WhatsApp delivery or an appointment. The site stays WhatsApp-only until the deployment URL is configured.

If the site cannot confirm a write, check the sheet and Apps Script Executions. Retrying unchanged details on the same page reuses the request ID. Refreshing the page creates a new ID. The public endpoint validates fields and ignores duplicate IDs but can receive spam. Monitor submissions and quotas. To update deployed script code, use Deploy → Manage deployments → Edit → New version → Deploy.

[Google Apps Script web app documentation](https://developers.google.com/apps-script/guides/web)
