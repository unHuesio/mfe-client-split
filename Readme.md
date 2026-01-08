### Microfrontends with module federation playground

#### How to run
- Install all dependencies ```pnpm install```
- Run discovery manifest file ```pnpm run serve:discovery```
- Run all apps ```pnpm run start```

#### App Structure
- AppShell: wrapper, loads home
- - HomeMFE: main home app, loads profile and user apps
- - - ProfileMFE: sends event to user app
- - - UserMFE: listen to event notification on profile changes