## Mizan manual test plan

### Auth + onboarding
- [ ] Register a new account
- [ ] Confirm redirect into app after login (or confirm email flow if enabled)
- [ ] Confirm default habits appear once (no duplicates after reload)
- [ ] Sign out works and redirects to `/login`

### Dashboard
- [ ] DO toggle persists after refresh
- [ ] DON’T violation toggle persists after refresh
- [ ] Timed habit:
  - [ ] Start/pause/reset works
  - [ ] Save progress writes `seconds_done`
  - [ ] Auto-complete at goal marks habit done and writes `seconds_done`

### Points
- [ ] Completing a non-timed DO gives +10 (and toggling off removes it)
- [ ] Violating a DON’T gives -15 (and toggling back refunds +15)
- [ ] “Points today” updates without refresh (realtime enabled) or after refresh (fallback)

### Habits manager
- [ ] Add DO habit (timed and non-timed)
- [ ] Add DON’T habit (timed toggle should be disabled)
- [ ] Edit habit name/category/goal
- [ ] Disable habit removes it from active lists
- [ ] Reorder with drag and drop persists after refresh (requires `sort_order` migration)

### Analytics
- [ ] Page loads (no errors)
- [ ] Streak and charts render

### Profile
- [ ] Export CSV downloads and opens correctly
- [ ] Reset today clears today’s `habit_logs` and `point_events`

