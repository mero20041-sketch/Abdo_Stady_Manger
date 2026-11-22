# Genius Study Manager

Arabic study-management web app.

## Deploy with GitHub Pages
1. Create a new GitHub repository.
2. Upload **all files** in this folder (`index.html`, `manifest.json`, and `sw.js`) to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site.

## Firebase note
The app uses Firebase Authentication and Cloud Firestore. In Firebase Console:
- Add your GitHub Pages hostname to **Authentication → Settings → Authorized domains**.
- Review and configure Firestore Security Rules before using real accounts/data.

GitHub Pages serves the site over HTTPS, which is required for service workers and most PWA features.
