document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Load the CSV file
        const data = await d3.csv('data/d3_ready_dataset_final.csv');

        // Parse the data
        let globalData = parseData(data);

        // Group the data using D3 v7+ grouping methods
        const groupedData = Array.from(
            d3.group(globalData, d => d.category),
            ([category, categoryGroup]) => {
                const segmentSums = Array.from(
                    d3.group(categoryGroup, d => d.segment),
                    ([segment, segmentGroup]) => ({
                        segment,
                        profit: d3.sum(segmentGroup, d => d.profit)
                    })
                );
                return { category, segments: segmentSums };
            }
        );

        // Set up the margins and dimensions
        const margin = {top: 20, right: 150, bottom: 50, left: 100};
        const width = 800 - margin.left - margin.right;
        const height = 400 - margin.top - margin.bottom;

        // Create the SVG container
        const svg = d3.select("#chart").append("svg")
            .attr("width", width + margin.left + margin.right)
            .attr("height", height + margin.top + margin.bottom)
            .append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // Create tooltip div
        const tooltip = d3.select("body").append("div")
            .attr("class", "tooltip")
            .style("position", "absolute")
            .style("background", "white")
            .style("padding", "10px")
            .style("border", "1px solid black")
            .style("border-radius", "5px")
            .style("pointer-events", "none")
            .style("opacity", 0);

        // Define the color scale
        const segments = [...new Set(globalData.map(d => d.segment))];
        const color = d3.scaleOrdinal()
            .domain(segments)
            .range(d3.schemeCategory10);

        // Prepare data for stacking
        const stackedData = groupedData.map(cat => {
            const entry = { category: cat.category };
            segments.forEach(segment => {
                const segmentData = cat.segments.find(s => s.segment === segment);
                entry[segment] = segmentData ? segmentData.profit : 0;
            });
            return entry;
        });

        // Stack the data
        const stack = d3.stack().keys(segments);
        const processedStackedData = stack(stackedData);

        // Set up the x-axis scale (category)
        const x = d3.scaleBand()
            .domain(groupedData.map(d => d.category))
            .range([0, width])
            .padding(0.1);

        // Set up the y-axis scale (profit)
        const y = d3.scaleLinear()
            .domain([0, d3.max(processedStackedData, d => d3.max(d, d => d[1]))])
            .nice()
            .range([height, 0]);

        // Add the x-axis
        svg.append("g")
            .attr("transform", `translate(0,${height})`)
            .call(d3.axisBottom(x))
            .selectAll("text")
            .attr("transform", "rotate(-45)")
            .style("text-anchor", "end");

        // Add the y-axis
        svg.append("g")
            .call(d3.axisLeft(y).tickFormat(d3.format("$,")));

        // Add the stacked bars
        const layers = svg.selectAll(".layer")
            .data(processedStackedData)
            .enter().append("g")
            .attr("fill", d => color(d.key));

        layers.selectAll("rect")
            .data(d => d)
            .enter().append("rect")
            .attr("x", d => x(d.data.category))
            .attr("y", d => y(d[1]))
            .attr("height", d => y(d[0]) - y(d[1]))
            .attr("width", x.bandwidth())
            .on("mouseover", function(event, d) {
                // Find the segment for this bar
                const segment = processedStackedData.find(layer => 
                    layer.some(bar => bar === d)
                ).key;
                
                // Calculate the profit for this segment in this category
                const profit = d.data[segment];
                
                // Show tooltip
                tooltip.transition()
                    .duration(200)
                    .style("opacity", .9);
                tooltip.html(`
                    <strong>Category:</strong> ${d.data.category}<br>
                    <strong>Segment:</strong> ${segment}<br>
                    <strong>Profit:</strong> $${profit.toLocaleString()}
                `)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
                
                // Highlight the bar
                d3.select(this)
                    .style("opacity", 0.7);
            })
            .on("mouseout", function() {
                // Hide tooltip
                tooltip.transition()
                    .duration(500)
                    .style("opacity", 0);
                
                // Remove highlight
                d3.select(this)
                    .style("opacity", 1);
            });

        // Add a legend
        const legend = svg.selectAll(".legend")
            .data(segments)
            .enter().append("g")
            .attr("class", "legend")
            .attr("transform", (d, i) => `translate(${width + 20},${i * 30})`);

        legend.append("rect")
            .attr("x", 0)
            .attr("width", 18)
            .attr("height", 18)
            .style("fill", d => color(d));

        legend.append("text")
            .attr("x", 24)
            .attr("y", 9)
            .attr("dy", ".35em")
            .text(d => d);

    } catch (error) {
        console.error('Error loading or processing data:', error);
    }
});

function parseData(data) {
    return data.map(d => ({
        orderDate: new Date(d.Order_Date_ISO),
        shipDate: new Date(d.Ship_Date_ISO),
        
        sales: +d.Sales,
        quantity: +d.Quantity,
        discount: +d.Discount,
        profit: +d.Profit,
        shippingCost: +d.Shipping_Cost,
        profitMargin: +d.Profit_Margin,
        processingDays: +d.Processing_Days,
        
        orderId: d.Order_ID,
        customerId: d.Customer_ID,
        customerName: d.Customer_Name,
        segment: d.Segment,
        city: d.City,
        state: d.State,
        country: d.Country,
        region: d.Region,
        market: d.Market,
        productId: d.Product_ID,
        category: d.Category,
        subCategory: d.Sub_Category,
        productName: d.Product_Name,
        orderPriority: d.Order_Priority,
        shipMode: d.Ship_Mode,
        
        orderYear: +d.Order_Date_Year,
        orderMonth: +d.Order_Date_Month,
        orderQuarter: +d.Order_Date_Quarter
    }));
}