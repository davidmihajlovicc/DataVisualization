export function drawTimeline(data) {

    const margin = { top: 50, right: 20, bottom: 60, left: 50 };

    const width = 650 - margin.left - margin.right;
    const height = 450 - margin.top - margin.bottom;

    const svg = d3.select('#timeline')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);

    svg.selectAll('*').remove();

    const chart = svg.append('g')
        .attr('transform', `translate(${margin.left}, ${margin.top})`);

    // ======================
    // DATA
    // ======================
    const yearlyData = d3.rollups(
        data,
        v => v.length,
        d => d.year
    )
    .map(d => ({ year: d[0], count: d[1] }))
    .sort((a, b) => a.year - b.year);

    // ======================
    // SCALES
    // ======================
    const x = d3.scaleLinear()
        .domain(d3.extent(yearlyData, d => d.year))
        .range([0, width]);

    const y = d3.scaleLinear()
        .domain([0, d3.max(yearlyData, d => d.count)])
        .nice()
        .range([height, 0]);

    // ======================
    // AXES
    // ======================
    chart.append('g')
        .attr('transform', `translate(0, ${height})`)
        .call(d3.axisBottom(x).tickFormat(d3.format('d')));

    chart.append('g')
        .call(d3.axisLeft(y));

    chart.selectAll('.domain, .tick line')
        .style('stroke', 'rgba(255,255,255,0.10)');

    chart.selectAll('.tick text')
        .style('fill', '#9fb2c7')
        .style('font-size', '11px');

    // ======================
    // LINE + AREA
    // ======================
    const line = d3.line()
        .x(d => x(d.year))
        .y(d => y(d.count))
        .curve(d3.curveMonotoneX);

    const area = d3.area()
        .x(d => x(d.year))
        .y0(height)
        .y1(d => y(d.count))
        .curve(d3.curveMonotoneX);

    chart.append('path')
        .datum(yearlyData)
        .attr('fill', 'rgba(239, 68, 68, 0.10)')
        .attr('d', area);

    const path = chart.append('path')
        .datum(yearlyData)
        .attr('fill', 'none')
        .attr('stroke', '#ef4444')
        .attr('stroke-width', 3)
        .attr('d', line);

    // animation
    const totalLength = path.node().getTotalLength();

    path
        .attr('stroke-dasharray', totalLength)
        .attr('stroke-dashoffset', totalLength)
        .transition()
        .duration(900)
        .ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0);

    // ======================
    // HOVER LABEL (NEW)
    // ======================
    const hoverLabel = chart.append('text')
        .style('fill', '#f87171')
        .style('font-size', '12px')
        .style('font-weight', '700')
        .style('opacity', 0)
        .attr('text-anchor', 'middle');

    // ======================
    // POINTS
    // ======================
    chart.selectAll('.point')
        .data(yearlyData)
        .enter()
        .append('circle')
        .attr('cx', d => x(d.year))
        .attr('cy', d => y(d.count))
        .attr('r', 4)
        .attr('fill', '#f87171')
        .style('cursor', 'pointer')

        .on('mouseover', function(event, d) {

            d3.select(this)
                .transition()
                .duration(120)
                .attr('r', 6);

            hoverLabel
                .attr('x', x(d.year))
                .attr('y', y(d.count) - 12)
                .text(d.count)
                .transition()
                .duration(120)
                .style('opacity', 1);
        })

        .on('mousemove', function(event, d) {

            hoverLabel
                .attr('x', x(d.year))
                .attr('y', y(d.count) - 12);
        })

        .on('mouseout', function() {

            d3.select(this)
                .transition()
                .duration(120)
                .attr('r', 4);

            hoverLabel
                .transition()
                .duration(120)
                .style('opacity', 0);
        });

    // ======================
    // TITLE
    // ======================
    chart.append('text')
        .attr('x', width / 2)
        .attr('y', -20)
        .attr('text-anchor', 'middle')
        .style('fill', '#eaf2ff')
        .style('font-size', '18px')
        .style('font-weight', '700')
        .text('Pirate Attacks Over Time');
}