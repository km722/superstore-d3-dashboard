// Function to create scatter plot
function createDiscountProfitScatterPlot(data) {
    // Set the dimensions and margins of the graph
    const margin = {top: 40, right: 40, bottom: 60, left: 80};
    const width = 800 - margin.left - margin.right;
    const height = 600 - margin.top - margin.bottom;

    
    d3.select("#scatter-plot").selectAll("*").remove();

    // create the SVG container
    const svg = d3.select("#scatter-plot")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // create scales
    const xScale = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.discount)])
        .nice()
        .range([0, width]);

    const yScale = d3.scaleLinear()
        .domain([d3.min(data, d => d.profit), d3.max(data, d => d.profit)])
        .nice()
        .range([height, 0]);

    // Color scale based on profit
    const colorScale = d3.scaleSequential()
        .domain([d3.min(data, d => d.profit), d3.max(data, d => d.profit)])
        .interpolator(d3.interpolateRdYlGn);

    // create and add X-axis
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale))
        .append("text")
        .attr("x", width / 2)
        .attr("y", 40)
        .attr("fill", "black")
        .text("Discount")
        .style("font-size", "14px");

    // create and add Y-axis
    svg.append("g")
        .call(d3.axisLeft(yScale))
        .append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2)
        .attr("y", -50)
        .attr("fill", "black")
        .text("Profit")
        .style("font-size", "14px");

    // add title
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", -10)
        .attr("text-anchor", "middle")
        .style("font-size", "16px")
        .text("Discount vs Profit Scatter Plot");

    // create data points
    svg.append("g")
        .selectAll("dot")
        .data(data)
        .enter()
        .append("circle")
        .attr("cx", d => xScale(d.discount))
        .attr("cy", d => yScale(d.profit))
        .attr("r", 4)
        .style("fill", d => colorScale(d.profit))
        .style("opacity", 0.7)
        .on("mouseover", function(event, d) {
            // S=show tooltip on mouseover
            d3.select("#tooltip")
                .style("display", "block")
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px")
                .html(`
                    <strong>Discount:</strong> ${d.discount.toFixed(2)}<br>
                    <strong>Profit:</strong> $${d.profit.toFixed(2)}<br>
                    <strong>Product:</strong> ${d.productName}
                `);
        })
        .on("mouseout", function() {
            // Hide tooltip on mouseout
            d3.select("#tooltip").style("display", "none");
        });

    // add tooltip div
    if (d3.select("#tooltip").empty()) {
        d3.select("body")
            .append("div")
            .attr("id", "tooltip")
            .style("position", "absolute")
            .style("background", "white")
            .style("border", "1px solid black")
            .style("padding", "10px")
            .style("display", "none")
            .style("pointer-events", "none");
    }
}

// dunction to parse data
function parseData(data) {
    return data.map(d => {
        return {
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
        };
    });
}

//load and process data
d3.csv('data/d3_ready_dataset_final.csv').then(function(data) {
    // parse the data
    const processedData = parseData(data);
    
    // create the scatter plot
    createDiscountProfitScatterPlot(processedData);
    
    // optional: Log data for verification
    console.log('Data is loaded', processedData.length);
    console.log(processedData.slice(0, 5));
}).catch(function(error) {
    // handle any errors in data loading
    console.error("Error loading the CSV file:", error);
});