export function drawDonutChart(data) {

    const width = 350;
    const height = 340;

    const radius = Math.min(width, height) / 2 - 20;

    const svg = d3.select('#donutChart')
        .attr('width', width)
        .attr('height', height);

    svg.selectAll('*').remove();

    const chartGroup = svg.append('g')
        .attr('transform', `translate(${width / 2}, ${height / 2})`);


    const grouped = d3.rollups(
        data,
        v => v.length,
        d => d.attack_type
    );


    const color = d3.scaleOrdinal()
        .domain(grouped.map(d => d[0]))
        .range(d3.schemeTableau10);


    const pie = d3.pie()
        .value(d => d[1])
        .sort(null);


    const arc = d3.arc()
        .innerRadius(70)
        .outerRadius(radius);

    const hoverArc = d3.arc()
        .innerRadius(70)
        .outerRadius(radius + 10);


    const labelArc = d3.arc()
        .innerRadius(radius + 25)
        .outerRadius(radius + 25);


    const slices = chartGroup.selectAll('path')
        .data(pie(grouped))
        .enter()
        .append('path')
        .attr('d', arc)
        .attr('fill', d => color(d.data[0]))
        .attr('stroke', '#07111f')
        .style('stroke-width', '2px')
        .style('cursor', 'pointer')


        .on('mouseover', function(event, d) {

            d3.select(this)
                .transition()
                .duration(200)
                .attr('d', hoverArc);

            tooltip
                .style('opacity', 1)
                .html(`
                    <strong>${d.data[0]}</strong><br>
                    Attacks: ${d.data[1]}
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
                .duration(200)
                .attr('d', arc);

            tooltip.style('opacity', 0);
        });

   

    chartGroup.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '-5px')
        .style('fill', 'white')
        .style('font-size', '16px')
        .style('font-weight', '700')
        .text('Attack');

    chartGroup.append('text')
        .attr('text-anchor', 'middle')
        .attr('dy', '15px')
        .style('fill', '#7dd3fc')
        .style('font-size', '14px')
        .text('Types');


    const tooltip = d3.select('#tooltip');


    function midAngle(d) {
        return d.startAngle + (d.endAngle - d.startAngle) / 2;
    }
}