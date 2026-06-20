# Firebase Setup For Later

This project currently runs with local demo data. When you are ready for real accounts, product storage, and order records, create a free Firebase project and replace the dummy config.

## 1. Create Firebase project

1. Go to Firebase Console.
2. Create a project.
3. Add a web app.
4. Copy the config values.

## 2. Enable free services

Enable:

- Authentication: Email/password and Google.
- Firestore Database: start in production mode.
- Storage: start in production mode.

## 3. Add admin

After you create your owner account, copy its Firebase Auth UID and create:

```text
admins/{your-user-id}
```

with:

```json
{
  "email": "your-email@example.com",
  "createdAt": "server timestamp"
}
```

## 4. Rules

Copy `firestore.rules` into Firestore rules.

Copy `storage.rules` into Storage rules.

## 5. Config

Use `.env.example` as your checklist. The static version keeps config in `src/js/config.js`; a future Next.js/Firebase version can move those values into environment variables.
