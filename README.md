# GBBO Bracket 🧁

A Great British Bake Off bracket - Built with **LitElement**.

## 🚀 Features

- **Site settings**: A single button in the nav bar opens a pop-up with two things: a UK/US toggle
  (US by default) that switches air dates and renames the site to match what the show is called in that region, and
  a profile picker so a visitor can pick who they are from the list of participants. Both are
  remembered in the browser instead of a full login - once a profile is picked, the button shows
  that person's name and emoji, and the Vote page shows and saves that person's picks automatically
- **Standings**: A leaderboard page, linked from the nav, showing the final results of each
  season, newest first (2026 | 2025 | 2024). The live current-season toggle is switched off now that
  2026 is locked in and comes back when the next season starts. Only
  those final results get the gold/silver/bronze medals and rank colors (the per-week and Finals
  toggles are on hold while that part of the UI gets reconsidered)
- **Contestants**: Tapping a baker opens their profile, and arrows in the pop-up - or the left and
  right arrow keys - browse straight through the rest of the bakers without closing it. Each baker's
  card shows their star baker and technical wins in one row, and an eliminated baker's name is
  struck through and their photo faded
- **Voting**: Every week currently open for voting loads on the page at once, each in its own table
  for whoever is picked in Site settings, with a Save button of its own. The three picks - Star
  Baker, Technical Winner, Eliminated - are baker cards. Tapping one opens the same profile pop-up
  as the Contestants page, and browsing to another baker in it changes the pick to whoever is
  showing. If you already voted for a week, your
  picks are loaded back in automatically, and saving again updates that same pick rather than adding
  a duplicate. If a week has a description, an info icon next to its heading toggles it open and
  closed
- **Finals**: When Finals is marked active, it shows up on the Vote page after any open weeks, in
  the same kind of table but with three baker cards for the All-around Winner and the two other
  Finalists.
- **Finals Page**: A separate page at `/finals` showing the Finals standings in the same table as the home
  page, with a "Pick a finalist..." picker above it. Tapping one of the three finalists re-scores
  everyone's picks as if that baker won, and the rows slide into their new places (with ▲/▼ showing how
  far each person moved). Tapping the baker again goes back to the real standings
- **Next episode**: The home page counts down to the next episode for whichever region (UK/US) is
  selected. Once it has premiered, the countdown turns into a "Watch now" button that links to
  Channel 4 in the UK or Netflix in the US, and it stays on every episode that has already aired. Right underneath, a banner nags whoever is picked in
  Site settings to vote for that week - a light pink warning linking to the Vote page, or a neutral
  checkmark once they've saved their picks. Once anyone has voted for that week, a standings card
  shows underneath, ordered by each person's running total. Each row shows their picks, the points
  they scored that week (like "+3") and their total so far. A week that hasn't been scored yet shows
  last week's totals. During a season, everyone else's picks stay hidden until the visitor has cast their own, so no
  one gets spoiled before voting - that, and the banners on this card, are switched off while the
  season is over (one `SEASON_OVER` switch in the card's code). Once a week has been scored (from Week 3 on), a small ▲/▼ chip next
  to each name shows how many places they moved that week; no chip means their rank stayed the same. Arrow buttons labelled with the week
  (like "← Week 1") on the top right of the card let visitors look back at earlier weeks, and step
  forward again up to the current one
  - When the episode is the Finals, the card shows that week's description, then everyone's Finals picks in the same table instead
    of the trailer: 🏆 for their All-around Winner and 🍰 for the two other finalists, with
    eliminated bakers crossed out. Everyone's picks show right away since voting is closed, and
    "This Week" fills in once the finale is scored. The top three get 🥇🥈🥉 next to their names
    as the final result. The banner linking to the Finals page's "what if" picker is switched off
    while the season is over
- **Shared Page Metadata**: One `<gbbo-metadata>` tag in each page's `<head>` sets the browser tab
  title, the search description, and the picture and blurb that show up when someone shares a link
  in a group chat. Pages that say nothing fall back to shared defaults, so every link looks the same.
  Tabs show a cupcake 🧁 and read "GBBO Bracket: Standings" and the like - no year anywhere, so
  nothing needs renaming come September
- **LitElement Components**: Modern, reactive web components using LitElement
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Web Components**: Native browser support with Shadow DOM
- **ES6 Modules**: Modern JavaScript with proper module system
- **Vite Build System**: Fast development server and optimized builds

## 🛠️ Tech Stack

- **LitElement 3.x**: For building reactive web components
- **Tailwind CSS 3.x**: For utility-first styling
- **Vite 5.x**: Fast build tool and development server
- **Vanilla JavaScript**: No heavy frameworks, just modern web standards
- **ES6 Modules**: Native browser module support

## 📦 Installation

```bash
npm install
```

## 🚀 Development

```bash
npm start
```

## 🏗️ Building

### GitHub Pages (Recommended)
This project is configured to automatically deploy to GitHub Pages using GitHub Actions.

1. Push your changes to the `main` branch
2. GitHub Actions will automatically build and deploy to GitHub Pages
3. Your site will be available at `https://gbbo-bracket.github.io/`

### Manual Deployment
If you prefer to deploy manually:

1. Build the project: `npm run build:gh-pages`
2. The built files will be in the `dist/` directory
3. Push the contents of `dist/` to the `gh-pages` branch

### Local Testing
You can test the production build locally:

```bash
npm run build:gh-pages
npm run preview
```

## 📁 Project Structure

```
gbbo-bracket.github.io/
├── components/         # LitElement web components
│   ├── foundations/    # Shared building blocks (card, primary-button)
│   ├── shared/         # Header, footer, banners, callouts, loading states, site settings pop-up
│   └── home/ contestants/ rules/ standings/ finals/ vote/   # Per-page components
├── js/
│   ├── main.js              # Main application logic
│   ├── airtable-service.js  # Live Airtable reads/writes (results, points, votes)
│   ├── data/                # Saved copies of the baker and participant names, plus baker photo links and Finals picks (the rest loads live)
│   └── utils/               # Bakers, results, nominations, participants, UK/US region, profile
├── scripts/
│   └── sync-static-data.js  # Refreshes the saved baker and participant names from Airtable - run by hand when one is added (npm run sync-static-data)
├── src/
│   ├── input.css       # Tailwind CSS input
│   └── styles.css      # Colour palette and global styles
├── assets/images/      # Images served with the site
├── vite-plugins/       # Build helpers, including the <gbbo-metadata> head component
├── dist/               # Built files (auto-generated)
├── index.html          # Home page (one HTML file per page)
├── vite.config.js      # Vite configuration
├── postcss.config.js   # PostCSS configuration
├── tailwind.config.js  # Tailwind theme and file scanning
└── package.json        # Dependencies and scripts
```

## 🌟 Why LitElement + Vite?

- Because I'm trying to learn them better

## 🚀 Getting Started with New Components

To create a new LitElement component:

```javascript
import { LitElement, html, css } from 'lit';

export class MyComponent extends LitElement {
  static properties = {
    myProperty: { type: String }
  };

  static styles = css`
    :host {
      display: block;
    }
  `;

  render() {
    return html`
      <div>Hello ${this.myProperty}!</div>
    `;
  }
}

customElements.define('my-component', MyComponent);
```

## 🎨 Customization

- Modify component styles in the `static styles` property
- Add new reactive properties in `static properties`
- Use Tailwind CSS classes in your HTML templates
- Extend components with new methods and lifecycle hooks

## 🙏 Credits

The cupcake favicon is [Twemoji](https://commons.wikimedia.org/wiki/File:Twemoji12_1f9c1.svg) by
Twitter, used under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

## 🤝 Contributing

Our conventions - branch naming, PR expectations, project layout, the colour palette, and the
Airtable setup - live in [`.claude/skills/contributing/SKILL.md`](.claude/skills/contributing/SKILL.md),
which Claude Code also reads.

---

**Brought to you with love and a pinch of salt** 🧂