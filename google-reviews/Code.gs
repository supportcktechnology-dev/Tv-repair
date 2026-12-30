// Run listLocations from the editor once, then set the LOCATION script property.
function getPage_(url, token) {
  if (token) url += (url.includes('?') ? '&' : '?') + 'pageToken=' + encodeURIComponent(token);
  const response = UrlFetchApp.fetch(url, {
    headers: {Authorization: 'Bearer ' + ScriptApp.getOAuthToken()},
    muteHttpExceptions: true
  });
  if (response.getResponseCode() !== 200) {
    throw new Error('Business Profile request failed: HTTP ' + response.getResponseCode());
  }
  return JSON.parse(response.getContentText());
}

function listLocations() {
  let accountToken;
  do {
    const page = getPage_('https://mybusinessaccountmanagement.googleapis.com/v1/accounts', accountToken);
    for (const account of page.accounts || []) {
      let token;
      do {
        const locations = getPage_('https://mybusinessbusinessinformation.googleapis.com/v1/' +
          account.name + '/locations?readMask=name,title,storefrontAddress', token);
        for (const location of locations.locations || []) {
          console.log(location.title, location.storefrontAddress, account.name + '/' + location.name);
        }
        token = locations.nextPageToken;
      } while (token);
    }
    accountToken = page.nextPageToken;
  } while (accountToken);
}

function loadReviews_() {
  const location = PropertiesService.getScriptProperties().getProperty('LOCATION');
  if (!/^accounts\/\d+\/locations\/\d+$/.test(location)) throw new Error('Check LOCATION');
  const url = 'https://mybusiness.googleapis.com/v4/' + location + '/reviews?pageSize=50&orderBy=updateTime%20desc';
  const data = {reviews: []};
  const seen = new Set();
  let token;
  do {
    const page = getPage_(url, token);
    if (!token) {
      data.total = page.totalReviewCount || 0;
      data.average = page.averageRating || 0;
    }
    for (const row of page.reviews || []) {
      if (row.starRating !== 'FIVE' || seen.has(row.reviewId)) continue;
      seen.add(row.reviewId);
      data.reviews.push({
        stars: 5,
        author: row.reviewer && !row.reviewer.isAnonymous ? row.reviewer.displayName : 'Anonymous',
        comment: row.comment || '',
        created: row.createTime
      });
    }
    token = page.nextPageToken;
  } while (token);
  data.reviews.sort((a,b) => Date.parse(b.created) - Date.parse(a.created));
  return data;
}

function testReviews() {
  const result = loadReviews_();
  console.log(result.reviews.length + ' five-star ratings out of ' + result.total);
}

// Public endpoint. Never accept a location, token or URL from the caller.
function doGet() {
  const cache = CacheService.getScriptCache();
  const key = 'reviews:' + PropertiesService.getScriptProperties().getProperty('LOCATION');
  let json = cache.get(key);
  if (!json) {
    const lock = LockService.getScriptLock();
    try {
      lock.waitLock(10000);
      json = cache.get(key);
      if (!json) {
        json = JSON.stringify(loadReviews_());
        if (Utilities.newBlob(json).getBytes().length < 95000) cache.put(key, json, 600);
      }
    } catch (error) {
      console.error(error.message);
      json = JSON.stringify({unavailable:true});
    } finally {
      if (lock.hasLock()) lock.releaseLock();
    }
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
