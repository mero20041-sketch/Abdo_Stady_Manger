# Genius — Study Manager

A personal study-management web app I designed and built to help students organize their lessons, stay focused, and track their progress.

**Live demo:** https://mero20041-sketch.github.io/Abdo_Stady_Manger/

## Why I built it

I noticed that most of my siblings — the younger ones and the older ones in university and Thanaweya Amma (Egypt's national high-school diploma) — needed an app to organize their lessons and study time. Nothing they tried really fit how they study, so I built one myself to help them.

## What it does

- **Focus timer:** Pomodoro-style study sessions (25, 45, or 60 minutes) with breaks, built around the lesson you're studying.
- **Subjects and lessons:** Comes pre-loaded with Thanaweya Amma subjects, and you can add your own. Each lesson can be marked as new, unfinished, or skipped.
- **Lesson scheduling:** Plan lessons for a specific date and time, then start them straight into the timer.
- **Task board:** A Kanban board for study tasks.
- **Notes:** Auto-saving notes, so nothing is lost.
- **Statistics:** Weekly study chart, per-subject distribution, and a streak calendar that shows how consistent you've been.
- **Achievements:** 10 unlockable badges tied to real study activity.
- **Ambient sounds:** A mixer for focus sounds that keep playing in the background.
- **Flashcards:** Per-subject flashcards for revision.
- **Reminders:** Optional study reminders.

## Design and engineering notes

- The whole app is in Egyptian Arabic with a right-to-left (RTL) dark interface, because that's what my users actually speak and prefer.
- It's an installable Progressive Web App (PWA): it registers a service worker, works offline, and can be installed on a phone like a native app.
- Study data is stored locally in the browser (localStorage), so the app works with no account, and everything survives a page reload.
- Sign-in is optional (Firebase Authentication), with Cloud Firestore for users who want their data synced.
- Hosted on GitHub Pages, which serves the site over HTTPS — required for service workers and most PWA features.

## Built with

- HTML and CSS
- JavaScript
- Firebase (Authentication and Cloud Firestore) for the optional sign-in
- Service worker + web app manifest for the PWA features
- GitHub Pages for hosting

## What I learned

The biggest thing I learned from this project is organization: how to take a real need, break it into parts (timer, lessons, tasks, notes, stats), and organize them into one app that stays simple to use. Organizing the code and the features mattered just as much as writing them.

## Deploy it yourself (GitHub Pages)

1. Create a new GitHub repository.
2. Upload **all files** (`index.html`, `manifest.json`, and `sw.js`) to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site.

### Firebase note

The optional sign-in uses Firebase Authentication and Cloud Firestore. In Firebase Console:

- Add your GitHub Pages hostname to **Authentication → Settings → Authorized domains**.
- Review and configure Firestore Security Rules before using real accounts/data.

## What's next

- Simplify mobile navigation (the bottom bar currently holds many sections).
- Tie achievements and stats more strictly to real completed study time.
- Ask for notification permission only when the user turns on reminders.
