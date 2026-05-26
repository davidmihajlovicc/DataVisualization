import { drawMap } from './map.js';
import { drawDonutChart } from './donut.js';
import { drawHeatmap } from './heatmap.js';
import { drawTimeline } from './timeline.js';
import { drawBarChart } from './barChart.js';

let ALL_DATA = [];
let WORLD_DATA = null;

let filters = {
    yearFrom: 1993,
    yearTo: 2020,
    attackType: 'all',
    region: 'all',
    shoreFrom: 0,
    shoreTo: 1000
};

// ==========================
// LOAD DATA
// ==========================
Promise.all([
    d3.csv('./data/pirate_attacks.csv'),
    d3.json('./data/world.geojson')
]).then(([data, world]) => {

    data = data.slice(0, 5000);

    ALL_DATA = data.map(d => {

        const parsedDate = new Date(d.date);

        return {
            ...d,
            latitude: +d.latitude,
            longitude: +d.longitude,
            shore_distance: +d.shore_distance,
            year: parsedDate.getFullYear(),
            month: parsedDate.getMonth(),

            attack_type: clean(d.attack_type),
            eez_country: clean(d.eez_country),
            nearest_country: clean(d.nearest_country)
        };
    });

    WORLD_DATA = world;

    setupFilters();
    updateDashboard();
});

// ==========================
// CLEAN
// ==========================
function clean(v) {
    if (!v) return null;
    const value = v.trim();
    if (value === '' || value === 'NA' || value === 'N/A') return null;
    return value;
}

// ==========================
// FILTER ENGINE
// ==========================
function getFilteredData() {

    return ALL_DATA.filter(d => {

        const yearMatch =
            d.year >= filters.yearFrom &&
            d.year <= filters.yearTo;

        const typeMatch =
            filters.attackType === 'all'
            || d.attack_type === filters.attackType;

        const regionMatch =
            filters.region === 'all'
            || d.eez_country === filters.region
            || d.nearest_country === filters.region;

        const shoreMatch =
            d.shore_distance >= filters.shoreFrom &&
            d.shore_distance <= filters.shoreTo;

        return yearMatch && typeMatch && regionMatch && shoreMatch;
    });
}

// ==========================
// RENDER
// ==========================
function renderDashboard(filtered) {

    d3.select('#map').selectAll('*').remove();
    d3.select('#timeline').selectAll('*').remove();
    d3.select('#barChart').selectAll('*').remove();
    d3.select('#donutChart').selectAll('*').remove();
    d3.select('#heatmap').selectAll('*').remove();

    requestAnimationFrame(() => {
        drawMap(filtered, WORLD_DATA);
        drawTimeline(filtered);
        drawBarChart(filtered);
        drawDonutChart(filtered);
        drawHeatmap(filtered);
    });
}

function updateDashboard() {
    renderDashboard(getFilteredData());
}

// ==========================
// FILTER UI
// ==========================
function setupFilters() {

    // ======================
    // ATTACK TYPE
    // ======================
    const attackTypes = [...new Set(ALL_DATA.map(d => d.attack_type))].filter(Boolean);

    const attackSelect = d3.select('#attackTypeFilter');

    attackSelect.selectAll('*').remove();

    attackSelect.append('option')
        .attr('value', 'all')
        .text('All Types');

    attackTypes.forEach(t => {
        attackSelect.append('option')
            .attr('value', t)
            .text(t);
    });

    attackSelect.on('change', function () {
        filters.attackType = this.value;
        updateDashboard();
    });

    // ======================
    // REGION
    // ======================
    const regions = [...new Set(ALL_DATA.map(d => d.eez_country))].filter(Boolean);

    const regionSelect = d3.select('#regionFilter');

    regionSelect.selectAll('*').remove();

    regionSelect.append('option')
        .attr('value', 'all')
        .text('All Regions');

    regions.forEach(r => {
        regionSelect.append('option')
            .attr('value', r)
            .text(r);
    });

    regionSelect.on('change', function () {
        filters.region = this.value;
        updateDashboard();
    });

    // ======================
    // YEAR RANGE
    // ======================
    d3.select('#yearFrom').on('input', function () {
        filters.yearFrom = +this.value;
        d3.select('#yearFromValue').text(filters.yearFrom);
        updateDashboard();
    });

    d3.select('#yearTo').on('input', function () {
        filters.yearTo = +this.value;
        d3.select('#yearToValue').text(filters.yearTo);
        updateDashboard();
    });

    // ======================
    // SHORE RANGE
    // ======================
    d3.select('#shoreFrom').on('input', function () {
        filters.shoreFrom = +this.value;
        d3.select('#shoreFromValue').text(filters.shoreFrom + ' km');
        updateDashboard();
    });

    d3.select('#shoreTo').on('input', function () {
        filters.shoreTo = +this.value;
        d3.select('#shoreToValue').text(filters.shoreTo + ' km');
        updateDashboard();
    });
}