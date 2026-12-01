import { LitElement, html, css } from 'lit';
import './gbbo-final-standings.js';
import './gbbo-weekly-standings.js';
import '../shared/gbbo-loading-container.js';
import { pastYears } from './static-data.js';
import { fetchWeekRecords } from '../../js/utils/baker-results.js';
import { REGION_CHANGE_EVENT, getRegion, getAirDate, parseAirDate } from '../../js/utils/region.js';
import { FINALS_WEEK_ID, fetchWeekStandings } from '../../js/utils/nominations.js';

// The season shown by the (currently hidden) live toggle. 2026 has ended and is locked into the archive in static-data.js.
const CURRENT_YEAR = '2026';

// The toggles that never change: the live current-season total, the Finals
// standings, and the archived final standings from past seasons. Weeks are
// worked out at runtime from air dates and spliced in between the first two.
const STATIC_OPTIONS = {
  current: { id: 'current', label: CURRENT_YEAR, title: 'Current Standings', kind: 'current' },
  finals: { id: FINALS_WEEK_ID, label: 'Finals', title: `${CURRENT_YEAR} Finals Standings`, kind: 'week' },
  archive: Object.keys(pastYears).sort((a, b) => b - a).map(year => ({
    id: year,
    label: year,
    title: `${year} Final Results`,
    kind: 'archive',
    standings: pastYears[year]
  }))
};

// "Week 2: Biscuit Week" -> "Week 2", so the toggle stays short
function shortWeekLabel(title) {
  const match = /^Week\s+\d+/i.exec(title || '');
  return match ? match[0] : (title || 'Week');
}

/**
 * A row of toggles above the standings card that switches it between the live
 * current-season standings, that season's already-aired weeks (plus whichever
 * week is up next), Finals, and the final standings from past seasons.
 */
export class GBBOStandingsPicker extends LitElement {
  static properties = {
    selected: { type: String },
    description: { type: String },
    weekOptions: { type: Array },
    weekStandingsCache: { type: Object }
  };

  constructor() {
    super();
    this.selected = STATIC_OPTIONS.archive[0].id;
    this.description = '';
    this.weekOptions = [];
    this.weekStandingsCache = {};
    this.region = getRegion();
    this.handleRegionChange = this.handleRegionChange.bind(this);
  }

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }

    .standings-toggles {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-wrap: wrap;
      gap: 0.25rem;
      margin-bottom: 2rem;
    }

    button {
      background: none;
      border: none;
      border-radius: 0.5rem;
      padding: 0.35rem 0.75rem;
      cursor: pointer;
      font-family: inherit;
      font-size: 1.1rem;
      font-weight: 400;
      color: var(--body-text);
      transition: color 0.2s ease;
    }

    button:hover {
      color: var(--link-text-on-hover);
    }

    button:focus-visible {
      outline: 2px solid var(--royal-blue);
      outline-offset: 2px;
    }

    button[aria-current='true'] {
      font-weight: 700;
      color: var(--royal-blue);
    }

    .separator {
      color: rgba(33, 65, 119, 0.35);
    }

    @media (max-width: 640px) {
      .standings-toggles {
        margin-bottom: 1.5rem;
      }

      button {
        font-size: 1rem;
        padding: 0.35rem 0.5rem;
      }
    }
  `;

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener(REGION_CHANGE_EVENT, this.handleRegionChange);
    this.loadWeekOptions();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.removeEventListener(REGION_CHANGE_EVENT, this.handleRegionChange);
  }

  handleRegionChange(event) {
    this.region = event.detail.region;
    this.loadWeekOptions();
  }

  // Weeks that have already aired, plus whichever week airs next - in the
  // visitor's region, since the UK and US see different episodes air first.
  async loadWeekOptions() {
    try {
      const records = await fetchWeekRecords();
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const weeksWithDates = records
        .filter(record => record.id !== FINALS_WEEK_ID)
        .map(record => ({
          ...record,
          parsedAirDate: parseAirDate(getAirDate(record.data, this.region))
        }))
        .filter(record => !isNaN(record.parsedAirDate));

      const pastWeeks = weeksWithDates.filter(record => record.parsedAirDate < today);
      const nextWeek = weeksWithDates
        .filter(record => record.parsedAirDate >= today)
        .sort((a, b) => a.parsedAirDate - b.parsedAirDate)[0];

      const relevantWeeks = nextWeek ? [...pastWeeks, nextWeek] : pastWeeks;
      relevantWeeks.sort((a, b) => b.parsedAirDate - a.parsedAirDate);

      this.weekOptions = relevantWeeks.map(record => {
        const label = shortWeekLabel(record.data.Title);
        return { id: record.id, label, title: `${label} Standings`, kind: 'week' };
      });

      // The previously selected week may no longer be on offer after a region switch
      if (!this.options.some(option => option.id === this.selected)) {
        this.selected = STATIC_OPTIONS.archive[0].id;
      }
    } catch (error) {
      console.error('Failed to load standings week options:', error);
    }
  }

  // Week and Finals toggles are hidden for now while the product vision for
  // that view gets reconsidered - the week-loading/fetch logic above is left
  // in place so it's ready to bring back.
  get options() {
    return [
      // The live current-season toggle is retired now that 2026 is locked into
      // the archive. Re-add STATIC_OPTIONS.current here when a new season starts.
      ...STATIC_OPTIONS.archive
    ];
  }

  async handleSelect(id) {
    this.selected = id;

    const option = this.options.find(item => item.id === id);
    if (option?.kind === 'week' && !(id in this.weekStandingsCache)) {
      try {
        const standings = await fetchWeekStandings(id);
        this.weekStandingsCache = { ...this.weekStandingsCache, [id]: standings };
      } catch (error) {
        console.error(`Failed to load standings for ${option.label}:`, error);
        this.weekStandingsCache = { ...this.weekStandingsCache, [id]: [] };
      }
    }
  }

  // null tells <gbbo-standings> to fetch and cache the live totals itself;
  // undefined means a week's standings are still being fetched
  resolveStandings(option) {
    if (option.kind === 'current') return null;
    if (option.kind === 'archive') return option.standings;
    return this.weekStandingsCache[option.id];
  }

  render() {
    const option = this.options.find(item => item.id === this.selected) || STATIC_OPTIONS.archive[0];
    const standings = this.resolveStandings(option);

    return html`
      <div class="standings-toggles">
        ${this.options.map((item, index) => html`
          ${index > 0 ? html`<span class="separator" aria-hidden="true">|</span>` : ''}
          <button
            @click="${() => this.handleSelect(item.id)}"
            aria-current="${item.id === this.selected ? 'true' : 'false'}"
          >${item.label}</button>
        `)}
      </div>

      ${standings === undefined ? html`
        <gbbo-loading-container></gbbo-loading-container>
      ` : html`
        ${option.kind === 'week' ? html`
          <gbbo-weekly-standings
            .standings="${standings}"
            title="${option.title}"
            description="${this.description}"
          ></gbbo-weekly-standings>
        ` : html`
          <gbbo-final-standings
            .standings="${standings}"
            .final="${option.kind === 'archive'}"
            title="${option.title}"
            description="${this.description}"
          ></gbbo-final-standings>
        `}
      `}
    `;
  }
}

customElements.define('gbbo-standings-picker', GBBOStandingsPicker);
