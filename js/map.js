export function drawMap(data, world) {

    const width = 1000;
    const height = 700;

    const svg = d3.select('#map')
        .attr('width', width)
        .attr('height', height);

    svg.selectAll('*').remove();

    const g = svg.append('g');

    const projection = d3.geoMercator()
        .scale(150)
        .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    const zoom = d3.zoom()
        .scaleExtent([1, 8])
        .on('zoom', (event) => {
            g.attr('transform', event.transform);
        });

    svg.call(zoom);

    svg.on('dblclick.zoom', null);

+    g.selectAll('path')
        .data(world.features)
        .enter()
        .append('path')
        .attr('d', path)
        .attr('class', 'country');

    const tooltip = d3.select('#tooltip');

    // DRAW ATTACKS
    g.selectAll('circle')
        .data(data)
        .enter()
        .append('circle')
        .attr('cx', d => {
            const coords = projection([d.longitude, d.latitude]);
            return coords ? coords[0] : 0;
        })
        .attr('cy', d => {
            const coords = projection([d.longitude, d.latitude]);
            return coords ? coords[1] : 0;
        })
        .attr('r', 0)
        .attr('class', 'attack-circle')

        // TOOLTIP
        .on('mouseover', function (event, d) {

            d3.select(this)
                .transition()
                .duration(150)
                .attr('r', 8);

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

        .on('mousemove', function (event) {
            tooltip
                .style('left', (event.pageX + 15) + 'px')
                .style('top', (event.pageY - 30) + 'px');
        })

        .on('mouseout', function () {

            d3.select(this)
                .transition()
                .duration(150)
                .attr('r', 4);

            tooltip.style('opacity', 0);
        })

        // CLICK TO ZOOM INTO POINT
        .on('click', function (event, d) {

            const coords = projection([d.longitude, d.latitude]);
            if (!coords) return;

            const [x, y] = coords;

            svg.transition()
                .duration(1200)
                .call(
                    zoom.transform,
                    d3.zoomIdentity
                        .translate(width / 2, height / 2)
                        .scale(4)
                        .translate(-x, -y)
                );
        })

        .transition()
        .duration(1000)
        .attr('r', 4);

    svg.on('dblclick', () => {

        svg.transition()
            .duration(1000)
            .call(zoom.transform, d3.zoomIdentity);
    });
}