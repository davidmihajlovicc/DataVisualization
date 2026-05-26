export function drawDonutChart(data) {

    const width = 360;
    const height = 340;
    const radius = Math.min(width, height) / 2 - 20;

    const svg = d3.select('#donutChart')
        .attr('width', width)
        .attr('height', height);

    svg.selectAll('*').remove();

    const chartGroup = svg.append('g')
        .attr('transform', `translate(${width / 2}, ${height / 2})`);

    const tooltip = d3.select('#tooltip');

    // ======================
    // CLEAN TYPE
    // ======================
    const cleanType = (t) => {
        t = (t || '').trim();
        if (!t || ['NA', 'N/A', 'null', 'undefined'].includes(t)) return 'Other';
        return t;
    };

    let grouped = d3.rollups(
        data,
        v => v.length,
        d => cleanType(d.attack_type)
    )
    .sort((a, b) => b[1] - a[1]);

    const TOP_N = 5;

    let expanded = false;

    function getData() {

        if (expanded) {
            return grouped;
        }

        const top = grouped.slice(0, TOP_N);
        const rest = grouped.slice(TOP_N);

        const otherCount = d3.sum(rest, d => d[1]);

        const finalData = [...top];

        if (otherCount > 0) {
            finalData.push(['Other', otherCount]);
        }

        return finalData;
    }

    function render() {

        chartGroup.selectAll('*').remove();

        const finalData = getData();

        const total = d3.sum(finalData, d => d[1]);

        const color = d3.scaleOrdinal()
            .domain(finalData.map(d => d[0]))
            .range([
                '#38bdf8',
                '#60a5fa',
                '#818cf8',
                '#a78bfa',
                '#f472b6',
                '#94a3b8'
            ]);

        const pie = d3.pie()
            .value(d => d[1])
            .sort(null);

        const arc = d3.arc()
            .innerRadius(radius * 0.55)
            .outerRadius(radius);

        const arcHover = d3.arc()
            .innerRadius(radius * 0.55)
            .outerRadius(radius + 6);

        const slices = chartGroup.selectAll('path')
            .data(pie(finalData))
            .enter()
            .append('path')
            .attr('fill', d => color(d.data[0]))
            .attr('d', arc)
            .attr('stroke', '#0b1727')
            .attr('stroke-width', 2)
            .style('cursor', 'pointer');

        // ======================
        // HOVER
        // ======================
        slices
            .on('mouseover', function(event, d) {

                d3.select(this)
                    .transition()
                    .duration(120)
                    .attr('d', arcHover);

                const percent = ((d.data[1] / total) * 100).toFixed(1);

                tooltip
                    .style('opacity', 1)
                    .html(`
                        <strong>${d.data[0]}</strong><br>
                        Attacks: ${d.data[1]}<br>
                        (${percent}%)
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
                    .duration(120)
                    .attr('d', arc);

                tooltip.style('opacity', 0);
            })

            // ======================
            // CLICK → EXPAND OTHER
            // ======================
            .on('click', function(event, d) {

                if (d.data[0] === 'Other') {
                    expanded = !expanded;
                    render();
                }
            });

        // ======================
        // CENTER TEXT
        // ======================
        chartGroup.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', '-5px')
            .style('fill', 'white')
            .style('font-size', '16px')
            .style('font-weight', '700')
            .text('Attack Types');

        chartGroup.append('text')
            .attr('text-anchor', 'middle')
            .attr('dy', '18px')
            .style('fill', '#7dd3fc')
            .style('font-size', '13px')
            .text(`${total} attacks`);
    }

    render();
}