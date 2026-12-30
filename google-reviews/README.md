# Connect CK Technology's review feed

Until the feed URL is set, the TV uses the four existing reviews. This setup needs a Google account that manages the verified listing. Never put a password, OAuth token or API key in this website.

1. Use a standard Google Cloud project with [Business Profile API access](https://developers.google.com/my-business/content/prereqs). Enable Google My Business API, My Business Account Management API and My Business Business Information API. Configure the OAuth consent screen for the owner account.
2. Create a project at [Apps Script](https://script.google.com/home). In Project Settings, change the Google Cloud project to that project's number and enable "Show appsscript.json manifest file in editor". Copy Code.gs and appsscript.json from this folder into the matching editor files.
3. Run listLocations and authorize the script as the business owner or manager. Check the address in the execution log. Copy the matching accounts/NUMBER/locations/NUMBER into Project Settings → Script properties under LOCATION. Run testReviews and check the totals. If authorization fails, check the account, API approval, and enabled services before deploying.
4. Choose Deploy → New deployment → Web app. Execute as yourself and allow Anyone, including signed-out visitors. This publishes the reviewer names, comments, dates and ratings for five-star entries and the overall score and count. If your organization blocks public access, this deployment method will not work. Keep editor access private.
5. Open the deployed /exec URL in a signed-out browser. Confirm it returns JSON for the correct listing. In index.html, set data-review-feed="" to data-review-feed="YOUR_PUBLIC_EXEC_URL". Publish the updated site. No other Google credentials belong on the website.
6. Check the homepage in a signed-out browser. In developer tools, confirm the feed returns JSON and the newest five-star rating appears after the first image. If using a Content Security Policy, allow connections to https://script.google.com and https://script.googleusercontent.com.

The feed reads all pages, sorts newest first and uses a 10-minute script cache. Visible pages poll every 10 minutes. Google processing and caching can delay changes. The score and count cover all ratings. Only five-star entries appear in the slideshow, including ratings without text. Long comments are visually shortened to fit.

A failed request leaves the existing slides in place. On a fresh page load those are the four manually sourced reviews. A successful empty feed switches to images only. To disconnect, clear data-review-feed and disable the Apps Script deployment.

[Google review API](https://developers.google.com/my-business/reference/rest/v4/accounts.locations.reviews/list) · [Apps Script web apps](https://developers.google.com/apps-script/guides/web) · [Business Profile policies](https://developers.google.com/my-business/content/policies)
