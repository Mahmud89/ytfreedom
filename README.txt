YouTube Freedom TV v1.3.0 - hosted on GitHub Pages (upload index.html, style.css, app.js, config.js)

Google sign-in (optional):
1. console.cloud.google.com > APIs & Services > OAuth consent screen: User type External, add your Google
   account under Test users, add scope .../auth/youtube.readonly. (Publish the app to stop sign-ins expiring every 7 days.)
2. Credentials > Create credentials > OAuth client ID > Application type "TVs and Limited Input devices".
3. Copy the Client ID and Client secret into config.js (clientId, clientSecret) and upload it.
4. On the TV: Settings > YouTube Account > Sign in, then open the shown address on your phone and enter the code.
