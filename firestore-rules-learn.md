# Firestore rule needed by the German app (and later the shared engine)

The German app saves progress to `learn/{uid}/de/{item}`: one small document per
word card, mistake, day, topic and setting. Only the signed-in owner may read or
write their own items.

The live rules are not in this repo, so **don't deploy a rules file from here**
(it would replace the English app's rules). Instead, open
Firebase console → Firestore → Rules, and add this block inside
`match /databases/{database}/documents { ... }`, next to the existing rules:

```
    // Personal learning progress (German app, shared engine)
    match /learn/{uid}/{app}/{item} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
```

Until it's added, the app still works: progress is kept on the device, and the
header shows "Cloud blocked, saved here". It uploads by itself once the rule exists.
