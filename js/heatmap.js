export function drawHeatmap(data) {

    const margin = {
        top: 60,
        right: 30,
        bottom: 60,
        left: 50
    };

    const width = 700 - margin.left - margin.right;
    const height = 450 - margin.top - margin.bottom;

    const svg = d3.select('#heatmap')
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
        d => d.year,
        d => d.month
    );

    let heatData = [];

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
        'Jan', 'Feb', 'Mar', 'Apr',
        'May', 'Jun', 'Jul', 'Aug',
        'Sep', 'Oct', 'Nov', 'Dec'
    ];


    const x = d3.scaleBand()
        .domain(d3.range(12))
        .range([0, width])
        .padding(0.08);

    const y = d3.scaleBand()
        .domain([...new Set(heatData.map(d => d.year))])
        .range([0, height])
        .padding(0.08);


    const color = d3.scaleSequential()
        .interpolator(d3.interpolateReds)
        .domain([0, d3.max(heatData, d => d.value)]);


    const tooltip = d3.select('#tooltip');


    chart.selectAll('rect')
        .data(heatData)
        .enter()
        .append('rect')

        .attr('x', d => x(d.month))
        .attr('y', d => y(d.year))

        .attr('rx', 5)
        .attr('ry', 5)

        .attr('width', x.bandwidth())
        .attr('height', y.bandwidth())

        .attr('fill', d => color(d.value))

        .style('stroke', 'rgba(255,255,255,0.05)')
        .style('stroke-width', 1)

        .style('cursor', 'pointer')

        // HOVER

        .on('mouseover', function(event, d) {

            d3.select(this)
                .transition()
                .duration(150)
                .style('stroke', 'white')
                .style('stroke-width', 2);

            tooltip
                .style('opacity', 1)
                .html(`
                    <strong>${months[d.month]} ${d.year}</strong><br>
                    Attacks: ${d.value}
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
                .style('stroke', 'rgba(255,255,255,0.05)')
                .style('stroke-width', 1);

            tooltip.style('opacity', 0);
        })


        .style('opacity', 0)

        .transition()
        .duration(800)
        .style('opacity', 1);

    

    const xAxis = chart.append('g')
        .attr('transform', `translate(0, ${height})`)
        .call(
            d3.axisBottom(x)
                .tickFormat(d => months[d])
        );


    const yAxis = chart.append('g')
        .call(
            d3.axisLeft(y)
                .tickValues(
                    y.domain().filter((d, i) => i % 2 === 0)
                )
        );

+
    xAxis.selectAll('text')
        .style('fill', '#d8e6f2')
        .style('font-size', '11px');

    yAxis.selectAll('text')
        .style('fill', '#d8e6f2')
        .style('font-size', '10px');

    xAxis.selectAll('path,line')
        .style('stroke', 'rgba(255,255,255,0.1)');

    yAxis.selectAll('path,line')
        .style('stroke', 'rgba(255,255,255,0.1)');


    chart.append('text')
        .attr('x', width / 2)
        .attr('y', -25)

        .attr('text-anchor', 'middle')

        .style('fill', 'white')

        .style('font-size', '18px')

        .style('font-weight', '700')

        .text('Pirate Attack Seasonality');

}