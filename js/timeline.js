export function drawTimeline(data) {

    const margin = { top: 40, right: 20, bottom: 60, left: 40 };
    const width = 650 - margin.left - margin.right;
    const height = 450 - margin.top - margin.bottom;

    const svg = d3.select('#timeline')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .append('g')
        .attr('transform', `translate(${margin.left}, ${margin.top})`);

    const yearlyData = d3.rollups(
        data,
        v => v.length,
        d => d.year
    ).map(d => ({ year: d[0], count: d[1] }))
    .sort((a,b) => a.year - b.year);

    const x = d3.scaleLinear()
        .domain(d3.extent(yearlyData, d => d.year))
        .range([0, width]);

    const y = d3.scaleLinear()
        .domain([0, d3.max(yearlyData, d => d.count)])
        .range([height, 0]);

    svg.append('g')
        .attr('transform', `translate(0, ${height})`)
        .call(d3.axisBottom(x).tickFormat(d3.format('d')));

    svg.append('g')
        .call(d3.axisLeft(y));

    const line = d3.line()
        .x(d => x(d.year))
        .y(d => y(d.count))
        .curve(d3.curveBasis);

    svg.append('path')
        .datum(yearlyData)
        .attr('fill', 'none')
        .attr('stroke', '#ef233c')
        .attr('stroke-width', 3)
        .attr('d', line);

    svg.append('text')
    .attr('x', width / 2)
    .attr('y', -15)

    .attr('text-anchor', 'middle')

    .style('fill', 'white')

    .style('font-size', '18px')

    .style('font-weight', '700')

    .text('Pirate Attacks Over Time');

    svg.selectAll('.domain, .tick line')
    .style('stroke', 'rgba(255,255,255,0.15)');

    svg.selectAll('.tick text')
    .style('fill', '#d8e6f2');
}