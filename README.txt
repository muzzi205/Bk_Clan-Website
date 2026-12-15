IMPORTANT - UNZIP FIRST
  Right-click the zip and choose "Extract All" (Windows) or double-click it
  (Mac). Then open index.html from the extracted bk-clan-site folder.
  If you open a page from inside the zip, it shows plain text with no
  styling, because the page cannot find site.css, site.js and the images.

BK CLAN WEBSITE - HTML, CSS and JavaScript

Open index.html in your browser to see the site.

Pages
  index.html        Home
  arena.html        Challenges, requests, score entry and confirmation
  members.html      Members
  rankings.html     Ranks
  leaderboard.html  Leaderboard (by wins)
  login.html        Sign in / create account

Other files
  site.css          All the styling. Colours are at the very top.
  site.js           All the JavaScript. Discord link and rank rules are at the top.
  images/           Logo, hero image and browser tab icon.

How it works right now
  Everything (accounts, challenges, scores, notifications) is saved in the
  browser's localStorage. That means the data lives only in the browser you
  are using: other people on other devices will not see it until Firebase
  is connected.

  The site starts empty. Create an account on the Sign in page and you
  appear on the Members and Leaderboard pages. To test a full match, create
  two accounts, send a challenge from one, log out, then sign in as the
  other to accept it and confirm the score.

Testing it
  The Sign in page has a "Test tools" box at the bottom:
    - Add 10 test players   fills the site with sample players (password bkclan1)
    - Player buttons        sign you in as that player straight away, no password
    - Delete all data       wipes everything saved in this browser
  Example: add the test players, jump in as AshStone and challenge LeoBK,
  go back to the Sign in page, jump in as LeoBK, accept and enter a score,
  then jump back to AshStone to confirm it.
  Before real members use the site, set TEST_MODE to false at the top of
  site.js and the box disappears.

Rules built in
  - Declining a ranked challenge is a forfeit: win for the challenger,
    loss for the player who declined.
  - Wins and losses are only added once the other player confirms the score.
  - Training matches never count.
  - Ranks: Member 0+, Veteran 100+, Elite 500+, Legend 1,000+, God 2,000+ wins
    (change them in RANKS at the top of site.js).

Hooking up Firebase later
  Only the "DATA LAYER" section near the top of site.js talks to
  localStorage (loadData, saveData, getSessionId, setSessionId). Replace
  those with Firebase and the rest of the site keeps working.
  Passwords are stored as plain text for now, so do not use real passwords
  until Firebase sign-in replaces this.
