// D3.js Interactive Visualization for ChatGPT Reviews (Track B)
// Required D3 version: v7 (https://d3js.org/d3.v7.min.js)

document.addEventListener('DOMContentLoaded', function () {
    // Load summary dataset
    d3.csv('chatgpt_monthly_summary.csv').then(data => {
        // Parse data types
        data.forEach(d => {
            d.total_reviews = +d.total_reviews;
            d.avg_rating = +d.avg_rating;
            d.rating_1 = +d.rating_1;
            d.rating_2 = +d.rating_2;
            d.rating_3 = +d.rating_3;
            d.rating_4 = +d.rating_4;
            d.rating_5 = +d.rating_5;
            d.low_ratings = +d.low_ratings;
            d.low_rating_pct = +d.low_rating_pct;
            d.avg_word_count = +d.avg_word_count;
            d.avg_words_low_rating = +d.avg_words_low_rating;
            d.avg_words_5star = +d.avg_words_5star;
        });

        renderBarChart();
        renderLineChart(data);
        renderScatterChart(data);
    }).catch(error => {
        console.error('Error loading CSV data:', error);
    });
});

// 1. BAR CHART: Overall Rating Distribution
function renderBarChart() {
    const ratingData = [
        { rating: '5 Stars', count: 150215, pct: 76.36, avgWords: 7.4, color: '#2ecc71' },
        { rating: '4 Stars', count: 22897, pct: 11.64, avgWords: 11.1, color: '#3498db' },
        { rating: '3 Stars', count: 8157, pct: 4.15, avgWords: 13.9, color: '#f1c40f' },
        { rating: '2 Stars', count: 3375, pct: 1.72, avgWords: 18.0, color: '#e67e22' },
        { rating: '1 Star', count: 12083, pct: 6.14, avgWords: 15.6, color: '#e74c3c' }
    ];

    const margin = { top: 30, right: 30, bottom: 50, left: 70 };
    const width = 420 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const svg = d3.select("#rating-bar-chart")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const tooltip = d3.select("body").append("div")
        .attr("class", "d3-tooltip")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "rgba(0, 0, 0, 0.8)")
        .style("color", "#fff")
        .style("padding", "8px 12px")
        .style("border-radius", "4px")
        .style("font-size", "12px")
        .style("pointer-events", "none");

    const x = d3.scaleBand()
        .range([0, width])
        .domain(ratingData.map(d => d.rating))
        .padding(0.3);

    const y = d3.scaleLinear()
        .domain([0, 160000])
        .range([height, 0]);

    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x));

    svg.append("g")
        .call(d3.axisLeft(y).ticks(6).tickFormat(d3.format(".2s")));

    svg.selectAll(".bar")
        .data(ratingData)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.rating))
        .attr("width", x.bandwidth())
        .attr("fill", d => d.color)
        .attr("y", height)
        .attr("height", 0)
        .attr("rx", 4)
        .on("mouseover", function (event, d) {
            d3.select(this).attr("opacity", 0.7);
            tooltip.transition().duration(200).style("opacity", .9);
            tooltip.html(`<strong>${d.rating}</strong><br/>Count: ${d.count.toLocaleString()}<br/>Share: ${d.pct}%<br/>Avg Length: ${d.avgWords} words`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function () {
            d3.select(this).attr("opacity", 1);
            tooltip.transition().duration(500).style("opacity", 0);
        })
        .transition()
        .duration(1000)
        .attr("y", d => y(d.count))
        .attr("height", d => height - y(d.count));

    svg.selectAll(".label")
        .data(ratingData)
        .enter()
        .append("text")
        .attr("x", d => x(d.rating) + x.bandwidth() / 2)
        .attr("y", d => y(d.count) - 6)
        .attr("text-anchor", "middle")
        .style("font-size", "11px")
        .style("font-weight", "bold")
        .style("fill", "#2c3e50")
        .text(d => `${d.pct}%`);
}

// 2. TIME SERIES LINE CHART: Monthly Review Trends
function renderLineChart(data) {
    const margin = { top: 40, right: 40, bottom: 60, left: 60 };
    const width = 580 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const svg = d3.select("#monthly-line-chart")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const tooltip = d3.select("body").append("div")
        .attr("class", "d3-tooltip")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "rgba(0,0,0,0.85)")
        .style("color", "#fff")
        .style("padding", "8px 12px")
        .style("border-radius", "4px")
        .style("font-size", "12px")
        .style("pointer-events", "none");

    const x = d3.scaleBand()
        .domain(data.map(d => d.YearMonth))
        .range([0, width])
        .padding(0.1);

    const yLeft = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.total_reviews) * 1.1])
        .range([height, 0]);

    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "rotate(-35)")
        .style("text-anchor", "end");

    svg.append("g")
        .call(d3.axisLeft(yLeft).ticks(5).tickFormat(d3.format(".2s")));

    const lineTotal = d3.line()
        .x(d => x(d.YearMonth) + x.bandwidth() / 2)
        .y(d => yLeft(d.total_reviews))
        .curve(d3.curveMonotoneX);

    svg.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#3498db")
        .attr("stroke-width", 2.5)
        .attr("d", lineTotal);

    const lineLow = d3.line()
        .x(d => x(d.YearMonth) + x.bandwidth() / 2)
        .y(d => yLeft(d.low_ratings))
        .curve(d3.curveMonotoneX);

    svg.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#e74c3c")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "4,4")
        .attr("d", lineLow);

    svg.selectAll(".dot-total")
        .data(data)
        .enter()
        .append("circle")
        .attr("cx", d => x(d.YearMonth) + x.bandwidth() / 2)
        .attr("cy", d => yLeft(d.total_reviews))
        .attr("r", 4)
        .attr("fill", "#2980b9")
        .on("mouseover", function (event, d) {
            d3.select(this).attr("r", 7).attr("fill", "#1abc9c");
            tooltip.transition().duration(200).style("opacity", 0.95);
            tooltip.html(`
                <strong>Month: ${d.YearMonth}</strong><br/>
                Total Reviews: <b>${d.total_reviews.toLocaleString()}</b><br/>
                Avg Rating: <b>${d.avg_rating} ⭐</b><br/>
                1-2 Star Reviews: <b>${d.low_ratings.toLocaleString()} (${d.low_rating_pct}%)</b>
            `)
            .style("left", (event.pageX + 12) + "px")
            .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function () {
            d3.select(this).attr("r", 4).attr("fill", "#2980b9");
            tooltip.transition().duration(500).style("opacity", 0);
        });

    const highlightData = data.find(d => d.YearMonth === '2024-05');
    if (highlightData) {
        svg.append("circle")
            .attr("cx", x(highlightData.YearMonth) + x.bandwidth() / 2)
            .attr("cy", yLeft(highlightData.total_reviews))
            .attr("r", 10)
            .attr("fill", "none")
            .attr("stroke", "#e74c3c")
            .attr("stroke-width", 2)
            .style("stroke-dasharray", "2,2");

        svg.append("text")
            .attr("x", x(highlightData.YearMonth) - 70)
            .attr("y", yLeft(highlightData.total_reviews) - 15)
            .attr("fill", "#c0392b")
            .style("font-size", "11px")
            .style("font-weight", "bold")
            .text("GPT-4o Launch Peak!");
    }
}

// 3. GRAPH 3: SCATTER PLOT / BUBBLE CHART
function renderScatterChart(data) {
    const margin = { top: 40, right: 30, bottom: 60, left: 60 };
    const width = 500 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const svg = d3.select("#scatter-chart")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const tooltip = d3.select("body").append("div")
        .attr("class", "d3-tooltip")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "rgba(0,0,0,0.85)")
        .style("color", "#fff")
        .style("padding", "8px 12px")
        .style("border-radius", "4px")
        .style("font-size", "12px")
        .style("pointer-events", "none");

    const x = d3.scaleLinear()
        .domain([5, 14])
        .range([0, width]);

    const y = d3.scaleLinear()
        .domain([12, 26])
        .range([height, 0]);

    const rScale = d3.scaleSqrt()
        .domain([0, d3.max(data, d => d.total_reviews)])
        .range([5, 18]);

    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x).ticks(6).tickFormat(d => d + "%"));

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height + 45)
        .attr("text-anchor", "middle")
        .style("font-size", "11px")
        .style("fill", "#7f8c8d")
        .text("Low Rating Share (1-2 Stars %)");

    svg.append("g")
        .call(d3.axisLeft(y).ticks(6));

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2)
        .attr("y", -45)
        .attr("text-anchor", "middle")
        .style("font-size", "11px")
        .style("fill", "#7f8c8d")
        .text("Avg Words in Bad Reviews");

    svg.selectAll(".bubble")
        .data(data)
        .enter()
        .append("circle")
        .attr("class", "bubble")
        .attr("cx", d => x(d.low_rating_pct))
        .attr("cy", d => y(d.avg_words_low_rating))
        .attr("r", d => rScale(d.total_reviews))
        .attr("fill", d => d.low_rating_pct > 9 ? "#e74c3c" : "#3498db")
        .attr("opacity", 0.75)
        .attr("stroke", "#2c3e50")
        .attr("stroke-width", 1)
        .on("mouseover", function (event, d) {
            d3.select(this).attr("opacity", 1).attr("stroke-width", 2);
            tooltip.transition().duration(200).style("opacity", 0.95);
            tooltip.html(`
                <strong>Month: ${d.YearMonth}</strong><br/>
                Bad Review Share: <b>${d.low_rating_pct}%</b><br/>
                Avg Words in Bad Reviews: <b>${d.avg_words_low_rating} words</b><br/>
                Total Monthly Volume: <b>${d.total_reviews.toLocaleString()}</b>
            `)
            .style("left", (event.pageX + 12) + "px")
            .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function () {
            d3.select(this).attr("opacity", 0.75).attr("stroke-width", 1);
            tooltip.transition().duration(500).style("opacity", 0);
        });

    svg.selectAll(".bubble-label")
        .data(data)
        .enter()
        .append("text")
        .attr("x", d => x(d.low_rating_pct))
        .attr("y", d => y(d.avg_words_low_rating) + 3)
        .attr("text-anchor", "middle")
        .style("font-size", "9px")
        .style("font-weight", "bold")
        .style("fill", "#ffffff")
        .style("pointer-events", "none")
        .text(d => d.YearMonth.substring(2));
}