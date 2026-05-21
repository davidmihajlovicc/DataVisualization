export function drawBarChart(data) {

    const margin = {
        top: 45,
        right: 70,
        bottom: 40,
        left: 40
    };

    const width = 485 - margin.left - margin.right;
    const height = 360 - margin.top - margin.bottom;

    const svg = d3.select('#barChart')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);

    svg.selectAll('*').remove();

    const chart = svg.append('g')
        .attr(
            'transform',
            `translate(${margin.left}, ${margin.top})`
        );


    const grouped = d3.rollups(
        data,
        v => v.length,
        d => d.nearest_country
    )
    .map(d => ({
        country: d[0],
        count: d[1]
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

    // SCALES

    const x = d3.scaleLinear()
        .domain([0, d3.max(grouped, d => d.count)])
        .nice()
        // scaled down width so labels don't get cut
        .range([0, width - 50]);

    const y = d3.scaleBand()
        .domain(grouped.map(d => d.country))
        .range([0, height])
        .padding(0.25);


    chart.append('g')
        .attr('class', 'grid')
        .call(
            d3.axisBottom(x)
                .tickSize(height)
                .tickFormat('')
        )
        .style('opacity', 0.08);


    const yAxis = chart.append('g')
        .call(d3.axisLeft(y));

    const xAxis = chart.append('g')
        .attr('transform', `translate(0, ${height})`)
        .call(
            d3.axisBottom(x)
                .ticks(5)
        );


    yAxis.selectAll('text')
        .style('fill', '#d8e6f2')
        .style('font-size', '11px')
        .style('font-weight', '500');

    xAxis.selectAll('text')
        .style('fill', '#9fb3c8')
        .style('font-size', '10px');

    yAxis.selectAll('path,line')
        .style('stroke', 'rgba(255,255,255,0.1)');

    xAxis.selectAll('path,line')
        .style('stroke', 'rgba(255,255,255,0.1)');


    const tooltip = d3.select('#tooltip');


    chart.selectAll('.bar')
        .data(grouped)
        .enter()
        .append('rect')

        .attr('class', 'bar')

        .attr('x', 0)

        .attr('y', d => y(d.country))

        .attr('rx', 8)
        .attr('ry', 8)

        .attr('height', y.bandwidth())

        .attr('width', 0)

        .attr('fill', '#ef233c')

        .style('cursor', 'pointer')

        // HOVER

        .on('mouseover', function(event, d) {

            d3.select(this)
                .transition()
                .duration(150)
                .attr('fill', '#ff9e00');

            tooltip
                .style('opacity', 1)
                .html(`
                    <strong>${d.country}</strong><br>
                    Attacks: ${d.count}
                `)
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 20) + 'px');
        })

        .on('mousemove', function(event) {

            tooltip
                .style('left', (event.pageX + 10) + 'px')
                .style('top', (event.pageY - 20) + 'px');
        })

        .on('mouseout', function() {

            d3.select(this)
                .transition()
                .duration(150)
                .attr('fill', '#ef233c');

            tooltip.style('opacity', 0);
        })


        .transition()
        .duration(1200)
        .ease(d3.easeCubicOut)
        .attr('width', d => x(d.count));


    chart.selectAll('.value-label')
        .data(grouped)
        .enter()
        .append('text')

        .attr('class', 'value-label')

        .attr('x', d => x(d.count) + 8)

        .attr('y', d => y(d.country) + y.bandwidth() / 2 + 4)

        .text(d => d.count)

        .style('fill', '#7dd3fc')

        .style('font-size', '11px')

        .style('font-weight', '600')

        .style('opacity', 0)

        .transition()
        .delay(800)
        .duration(400)
        .style('opacity', 1);

    // TITLE

    chart.append('text')
        .attr('x', width / 2)
        .attr('y', -18)

        .attr('text-anchor', 'middle')

        .style('fill', 'white')
        .style('font-size', '16px')
        .style('font-weight', '700')

        .text('Top 10 Dangerous Countries');
}