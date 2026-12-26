# Future Skills Navigator

Pick a job or describe your own. The app splits it into tasks, shows what AI can do in each, where your time moves, and which skills to build next.

## Run it

No build step and no dependencies:

```bash
python3 -m http.server 5201
```

Then open http://localhost:5201.

The 26 ready-made jobs work anywhere, and the search knows their other names. Mapping any other job needs Claude, so it only works when the page runs as an artifact on claude.ai.

## Where the numbers come from

- Job outlook, skill demand and new task types: World Economic Forum, [Future of Jobs Report 2027](https://www.weforum.org/reports/the-future-of-jobs-report-2027/). Role figures are read off a chart and can be one point out.
- The split into tasks and what AI can do in each are estimates. The report has no figures for these.

## Files

| File | What it does |
| --- | --- |
| `app.js` | State, text, and the request to Claude |
| `relief.js` | The 3D map of tasks |
| `outlook.js` | The chart of 158 roles |
| `shift.js` | How time moves between tasks |
| `skills.js` | The skill molecule |
| `presets.js`, `jobs.js` | Ready-made jobs |
| `wef.js` | Figures from the report |

Made by [Katya](https://heykatya.substack.com/?utm_source=future_jobs)
