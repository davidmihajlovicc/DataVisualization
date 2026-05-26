export function drawHeatmap(data) {

    const margin = { top: 60, right: 30, bottom: 60, left: 50 };

    const width = 700 - margin.left - margin.right;
    const height = 450 - margin.top - margin.bottom;

    const svg = d3.select('#heatmap')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);

    svg.selectAll('*').remove();

    const chart = svg.append('g')
        .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // ======================
    // DATA
    // ======================
    const grouped = d3.rollups(
        data,
        v => v.length,
        d => d.year,
        d => d.month
    );

    const heatData = [];

    grouped.forEach(year => {
        year[1].forEach(month => {
            heatData.push({
                year: year[0],
                month: month[0],
                value: month[1]
            });
        });
    });

    const months = [
        'Jan','Feb','Mar','Apr','May','Jun',
        'Jul','Aug','Sep','Oct','Nov','Dec'
    ];

    const years = [...new Set(heatData.map(d => d.year))].sort();

    // ======================
    // SCALES
    // ======================
    const x = d3.scaleBand()
        .domain(d3.range(12))
        .range([0, width])
        .padding(0.05);

    const y = d3.scaleBand()
        .domain(years)
        .range([0, height])
        .padding(0.05);

    const maxVal = d3.max(heatData, d => d.value);

    const color = d3.scaleLinear()
        .domain([0, maxVal])
        .range(['#0b1220', '#ef4444']);

    // ======================
    // CELLS
    // ======================
    const cells = chart.selectAll('rect')
        .data(heatData)
        .enter()
        .append('rect')
        .attr('x', d => x(d.month))
        .attr('y', d => y(d.year))
        .attr('width', x.bandwidth())
        .attr('height', y.bandwidth())
        .attr('rx', 3)
        .attr('ry', 3)
        .attr('fill', d => color(d.value))
        .style('stroke', 'rgba(255,255,255,0.03)')
        .style('cursor', 'pointer')
        .style('opacity', 0);

    cells.transition()
        .duration(400)
        .style('opacity', 1);

    // ======================
    // LABELS ON HOVER
    // ======================
    const labels = chart.selectAll('.heat-label')
        .data(heatData)
        .enter()
        .append('text')
        .attr('class', 'heat-label')
        .attr('x', d => x(d.month) + x.bandwidth() / 2)
        .attr('y', d => y(d.year) + y.bandwidth() / 2)
        .attr('text-anchor', 'middle')
        .attr('dominant-baseline', 'middle')
        .style('fill', 'white')
        .style('font-size', '10px')
        .style('font-weight', '700')
        .style('pointer-events', 'none')
        .style('opacity', 0)
        .text(d => d.value);

    // ======================
    // HOVER
    // ======================
    cells
        .on('mouseover', function(event, d) {

            d3.select(this)
                .style('stroke', '#ef4444')
                .style('stroke-width', 1.5);

            labels
                .filter(l => l.year === d.year && l.month === d.month)
                .style('opacity', 1);
        })
        .on('mouseout', function(event, d) {

            d3.select(this)
                .style('stroke', 'rgba(255,255,255,0.03)')
                .style('stroke-width', 1);

            labels
                .filter(l => l.year === d.year && l.month === d.month)
                .style('opacity', 0);
        });

    // ======================
    // AXES
    // ======================
    chart.append('g')
        .attr('transform', `translate(0, ${height})`)
        .call(d3.axisBottom(x).tickFormat(d => months[d]))
        .selectAll('text')
        .style('fill', '#9fb2c7');

    chart.append('g')
        .call(d3.axisLeft(y))
        .selectAll('text')
        .style('fill', '#9fb2c7');

    chart.selectAll('.domain, .tick line')
        .style('stroke', 'rgba(255,255,255,0.08)');

    // ======================
    // TITLE
    // ======================
    chart.append('text')
        .attr('x', width / 2)
        .attr('y', -25)
        .attr('text-anchor', 'middle')
        .style('fill', '#eaf2ff')
        .style('font-size', '18px')
        .style('font-weight', '700')
        .text('Pirate Attack Seasonality');

    // ======================
    // LEGEND (NEW 🔥)
    // ======================
    const legendWidth = 160;
    const legendHeight = 10;

    const legend = svg.append('g')
        .attr('transform', `translate(${width - 20}, 30)`);

    // gradient
    const defs = svg.append("defs");

    const gradient = defs.append("linearGradient")
        .attr("id", "heat-gradient")
        .attr("x1", "0%")
        .attr("x2", "100%");

    gradient.append("stop")
        .attr("offset", "0%")
        .attr("stop-color", "#0b1220");

    gradient.append("stop")
        .attr("offset", "100%")
        .attr("stop-color", "#ef4444");

    legend.append("rect")
        .attr("width", legendWidth)
        .attr("height", legendHeight)
        .style("fill", "url(#heat-gradient)");

    // min label
    legend.append("text")
        .attr("x", 0)
        .attr("y", 25)
        .style("fill", "#9fb2c7")
        .style("font-size", "10px")
        .text("0");

    // max label
    legend.append("text")
        .attr("x", legendWidth)
        .attr("y", 25)
        .attr("text-anchor", "end")
        .style("fill", "#9fb2c7")
        .style("font-size", "10px")
        .text(maxVal + " attacks");

    // legend title
    legend.append("text")
        .attr("x", 0)
        .attr("y", -6)
        .style("fill", "#eaf2ff")
        .style("font-size", "11px")
        .style("font-weight", "600")
        .text("Intensity");
}