export function drawMap(data, world) {

    const width = 1000;
    const height = 700;

    const svg = d3.select('#map')
        .attr('width', width)
        .attr('height', height);

    svg.selectAll('*').remove();

    const g = svg.append('g');

    // PROJECTION

    const projection = d3.geoMercator()
        .scale(150)
        .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    // ZOOM

    const zoom = d3.zoom()
        .scaleExtent([1, 6])
        .on('zoom', (event) => {
            g.attr('transform', event.transform);
        });

    svg.call(zoom);

    svg.on('dblclick.zoom', null);

    // COUNTRIES

    g.selectAll('path')
        .data(world.features)
        .enter()
        .append('path')
        .attr('d', path)
        .attr('class', 'country');

    const tooltip = d3.select('#tooltip');

    // PRECALCULATE COORDS (BIG PERFORMANCE BOOST)

    const projectedData = data.map(d => {

        const coords = projection([d.longitude, d.latitude]);

        return {
            ...d,
            x: coords ? coords[0] : null,
            y: coords ? coords[1] : null
        };
    }).filter(d => d.x !== null && d.y !== null);

    // CIRCLES

    const circles = g.selectAll('circle')
        .data(projectedData)
        .enter()
        .append('circle')

        .attr('cx', d => d.x)
        .attr('cy', d => d.y)

        // START SMALL
        .attr('r', 0)

        .attr('class', 'attack-circle')

        .style('pointer-events', 'all');

    // FAST LOAD ANIMATION

    circles.transition()
        .duration(450)
        .ease(d3.easeCubicOut)
        .attr('r', 4);

    // FAST HOVER

    circles
        .on('mouseover', function(event, d) {

            d3.select(this)
                .interrupt()
                .attr('r', 7);

            tooltip
                .style('opacity', 1)
                .html(`
                    <div style="font-size:16px;font-weight:600;margin-bottom:8px;color:#7dd3fc;">
                        Pirate Attack
                    </div>

                    <strong>Country:</strong> ${d.nearest_country}<br>
                    <strong>Attack:</strong> ${d.attack_type}<br>
                    <strong>Vessel:</strong> ${d.vessel_type}<br>
                    <strong>Date:</strong> ${d.date}
                `)
                .style('left', (event.pageX + 15) + 'px')
                .style('top', (event.pageY - 30) + 'px');
        })

        .on('mousemove', function(event) {

            tooltip
                .style('left', (event.pageX + 15) + 'px')
                .style('top', (event.pageY - 30) + 'px');
        })

        .on('mouseout', function() {

            d3.select(this)
                .interrupt()
                .attr('r', 4);

            tooltip.style('opacity', 0);
        })

        // CLICK TO ZOOM
        .on('click', function(event, d) {

            svg.transition()
                .duration(500)
                .call(
                    zoom.transform,
                    d3.zoomIdentity
                        .translate(width / 2, height / 2)
                        .scale(3)
                        .translate(-d.x, -d.y)
                );
        });

    // DOUBLE CLICK RESET

    svg.on('dblclick', () => {

        svg.transition()
            .duration(450)
            .call(
                zoom.transform,
                d3.zoomIdentity
            );
    });
}