MATH 108 COURSE WEBSITE
=======================

WHAT'S IN THIS FOLDER
  index.html      The student site (Units, Calendar, Resources).
  teacher.html    Your settings page. It isn't linked from the student site.
  settings.js     Your on/off switches and class dates.
  assets/         Styles, scripts, and the list of course files.
  files/          All the PDFs (slides, notes, practice, keys, review).

Answer keys for tests and quizzes, teacher editions, and exit tickets are NOT
in this folder. Nothing here needs a login.

PUTTING IT ONLINE (pick one)
  Netlify Drop (easiest): go to app.netlify.com/drop, sign in, and drag this
    whole folder onto the page. You get a web address right away.
  GitHub Pages: make a repository, upload the contents of this folder, then
    turn on Pages under Settings > Pages.
  School web server: ask your tech department to copy the folder up as-is.
  Google Sites can't host this folder directly, but you can link or embed the
    site's address from a Google Site once it's hosted somewhere above.

TURNING THINGS ON AND OFF
  1. Open teacher.html on your live site (your-address/teacher.html).
  2. Choose what students see, when files open, class dates, and any files
     to hide. Click "Preview student site" to check.
  3. Click "Download settings.js" and upload it in place of the old
     settings.js. (On Netlify Drop, drag the whole folder again with the new
     file inside.)

  Hiding a file only removes its link. The PDF is still on the server, so if
  something must stay private, delete it from files/ before uploading.

CLASS DATES
  Set the date of Day 1 and your no-school days on the teacher page. The site
  counts class days from there, shows a calendar and a "Today" box, and can
  open each day's files on its date. Check that Day 74 lands on May 5.

SNOW DAYS
  On teacher.html, use the Snow day box: pick the date and click Add snow day.
  "Use up the next flex day" keeps the final on its date; "Push everything
  back" moves every later day. Then download settings.js and upload it.

  From your phone, you can do it on GitHub instead: open settings.js, tap the
  pencil, and change the snowDays line to, for example:
      snowDays: [{"date": "2027-01-12", "flexDay": 39}],
  (use "flexDay": null to push everything back), then commit.
