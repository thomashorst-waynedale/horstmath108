/* Math 108 site settings.
   Easiest way to change these: open teacher.html, make your choices,
   click "Download settings.js", and replace this file on your site.
   You can also edit this file by hand: true = on, false = off. */
window.SITE_SETTINGS = {
  // What students can see
  show: {
    slides: true,     // slide decks (PDF)
    notes: true,      // guided notes
    practice: true,   // practice sheets
    keys: true,       // practice keys, final review sheet key, practice final key
    review: true,     // review handouts, labs, final review sheet, practice final, class data
    flashcards: true  // flashcard sets for each test
  },

  // When files open
  //   "all"        everything is open now
  //   "throughDay" open through openThroughDay; later days say "Coming soon"
  //   "byDate"     each day opens on its class date (needs firstDay below)
  release: "all",
  openThroughDay: 75,
  keyLag: 0,          // keys open this many class days after their lesson (0 = same day)

  // Class dates (used for the calendar, "Today", and release "byDate")
  firstDay: null,               // e.g. "2027-01-19"  (date of Day 1)
  meets: [1, 2, 3, 4, 5],       // days class meets: 1 = Mon ... 5 = Fri
  noSchool: [],                 // e.g. ["2027-02-15", "2027-03-22..2027-03-26"]

  // Individual files to hide (ids come from teacher.html)
  hidden: [],

  // Optional message at the top of every page (leave "" for none)
  announcement: "",

  // Course info
  teacher: "Mr. Horst",
  email: "thomas.horst@waynedale.us"
};
