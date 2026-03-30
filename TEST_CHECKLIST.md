# ToolFlow Test Checklist

## Core web app

- [ ] `npm.cmd run lint` passes
- [ ] `npm.cmd run build` passes
- [ ] `npm.cmd run dev` starts locally
- [ ] Dashboard loads without errors
- [ ] Tool search works
- [ ] Category filters work
- [ ] Add tool works
- [ ] Edit tool works
- [ ] Delete tool works
- [ ] Favorite toggle works
- [ ] Tool launch opens a new tab

## Analytics

- [ ] Daily usage chart renders
- [ ] Weekly trend chart renders
- [ ] Most used tools chart renders
- [ ] Category breakdown chart renders
- [ ] Top tools today cards render
- [ ] Privacy mode hides detailed analytics

## Auth and sync

- [ ] Magic-link sign-in works
- [ ] Signed-in session persists after refresh
- [ ] Tools sync between two browser sessions
- [ ] Settings sync between two browser sessions
- [ ] Usage analytics sync after extension upload

## Phone web / PWA

- [ ] Dashboard is easy to use on phone width
- [ ] Charts remain visible on phone
- [ ] Installed PWA opens from the home screen
- [ ] Signed-in phone session shows synced data

## Chrome extension

- [ ] Extension loads unpacked without manifest errors
- [ ] Popup accepts app URL and sync token
- [ ] Only active tabs count
- [ ] Idle time pauses tracking
- [ ] Only saved tool domains are counted
- [ ] Daily usage is stored by date
- [ ] Sync to `/api/extension/sync` succeeds
