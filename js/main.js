import { drawMap } from './map.js';
import { drawDonutChart } from './donut.js';
import { drawHeatmap } from './heatmap.js';
import { drawTimeline } from './timeline.js';
import { drawBarChart } from './barChart.js';



Promise.all([
    d3.csv('./data/pirate_attacks.csv'),
    d3.json('./data/world.geojson')
]).then(([data, world]) => {

    data.forEach(d => {
        d.latitude = +d.latitude;
        d.longitude = +d.longitude;

        d.year = new Date(d.date).getFullYear();
        d.month = new Date(d.date).getMonth();
    });

    drawMap(data, world);
    drawTimeline(data);
    drawBarChart(data);
    drawDonutChart(data);
    drawHeatmap(data);

    setupFilters(data, world);
});

function setupFilters(data, world) {

    const attackTypes = [
        ...new Set(
            data.map(d => d.attack_type)
        )
    ];

    const select = d3.select('#attackTypeFilter');


    attackTypes.forEach(type => {

        select.append('option')
            .attr('value', type)
            .text(type);

    });


    function updateDashboard() {

        const selectedType =
            d3.select('#attackTypeFilter').property('value');

        const selectedYear =
            +d3.select('#yearSlider').property('value');

        d3.select('#yearValue')
            .text(selectedYear);


        const filtered = data.filter(d => {

            const matchesYear =
                d.year <= selectedYear;

            const matchesType =
                selectedType === 'all'
                || d.attack_type === selectedType;

            return matchesYear && matchesType;
        });


        d3.select('#map').selectAll('*').remove();

        d3.select('#timeline').selectAll('*').remove();

        d3.select('#barChart').selectAll('*').remove();

        d3.select('#donutChart').selectAll('*').remove();

        d3.select('#heatmap').selectAll('*').remove();


        drawMap(filtered, world);

        drawTimeline(filtered);

        drawBarChart(filtered);

        drawDonutChart(filtered);

        drawHeatmap(filtered);
    }


    d3.select('#yearSlider')
        .on('input', updateDashboard);

    d3.select('#attackTypeFilter')
        .on('change', updateDashboard);
}