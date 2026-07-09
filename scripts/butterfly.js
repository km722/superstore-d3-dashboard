"use strict";
// For parsing data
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

document.addEventListener('DOMContentLoaded', async () => {
    try {
        // load the CSV file
        const data = await d3.csv('data/d3_ready_dataset_final.csv');

        // parse the data
        let globalData = parseData(data);

        // create dropdown container
        const dropdownContainer = d3.select("#butterfly")
            .append("div")
            .style("text-align", "center")
            .style("margin-bottom", "20px");

        // dropdown for selection
        const dropdown = dropdownContainer
            .append("select")
            .attr("id", "grouping-dropdown")
            .style("font-size", "16px")
            .style("padding", "5px");

        // dropdown options
        const groupingOptions = [
            { value: 'region', label: 'Region' },
            { value: 'category', label: 'Category' },
            { value: 'segment', label: 'Segment' }
        ];

        dropdown.selectAll("option")
            .data(groupingOptions)
            .enter()
            .append("option")
            .attr("value", d => d.value)
            .text(d => d.label);

        // set up the margins and dimensions
        const margin = {top: 50, right: 162, bottom: 80, left: 162}; // Increased bottom margin
        const width = 1100 - margin.left - margin.right;
        const height = 500 - margin.top - margin.bottom;

        // create the SVG container
        const svg = d3.select("#butterfly")
            .append("svg")
            .attr("width", width + margin.left + margin.right)
            .attr("height", height + margin.top + margin.bottom)
            .append("g")
            .attr("transform", `translate(${margin.left},${margin.top})`);

        // create tooltip
        const tooltip = d3.select("body").append("div")
            .attr("class", "tooltip")
            .style("position", "absolute")
            .style("background", "white")
            .style("padding", "10px")
            .style("border", "1px solid black")
            .style("border-radius", "5px")
            .style("pointer-events", "none")
            .style("opacity", 0);

        // color scales
        const profitColor = d3.scaleSequential(d3.interpolateBlues);
        const salesColor = d3.scaleSequential(d3.interpolateReds);

        function updateChart(groupingKey) {
            // group the data
            const groupedData = Array.from(
                d3.group(globalData, d => d[groupingKey]),
                ([key, group]) => ({
                    key,
                    totalProfit: d3.sum(group, d => d.profit),
                    totalSales: d3.sum(group, d => d.sales)
                })
            ).sort((a, b) => b.totalProfit - a.totalProfit);
        
            // determine max values for scaling with absolute values
            const maxProfit = d3.max(groupedData, d => Math.abs(d.totalProfit));
            const maxSales = d3.max(groupedData, d => Math.abs(d.totalSales));
        
            // ensure non-zero max values
            const safeMaxProfit = maxProfit > 0 ? maxProfit : 1;
            const safeMaxSales = maxSales > 0 ? maxSales : 1;
        
            // x Scales 
            const xSales = d3.scaleLinear()
                .domain([0, safeMaxSales])
                .range([width/2, 0])  // Sales extends from middle to left
                .nice();
        
            const xProfit = d3.scaleLinear()
                .domain([0, safeMaxProfit])
                .range([0, width/2])  // Profit extends from middle to right
                .nice();
        
            // y Scale
            const y = d3.scaleBand()
                .domain(groupedData.map(d => d.key))
                .range([height, 0])
                .padding(0.1);
        
            // Color Scales
            profitColor.domain([0, safeMaxProfit]);
            salesColor.domain([0, safeMaxSales]);
        
            // update Y-axis with transition
            const yAxisUpdate = svg.selectAll(".y-axis")
                .data([null])
                .join("g")
                .attr("class", "y-axis")
                .transition()
                .duration(750)
                .call(d3.axisLeft(y));
        
            // sales X-axis (from middle towards left)
            const salesXAxis = svg.selectAll(".sales-x-axis")
                .data([null])
                .join("g")
                .attr("class", "sales-x-axis")
                .attr("transform", `translate(0,${height + 10})`)
                .transition()
                .duration(750)
                .call(
                    d3.axisBottom(xSales)
                    .tickFormat(d => `$${d3.format(",")(d)}`)
                    .ticks(5)
                );
        
            // profit X-axis (from middle towards right)
            const profitXAxis = svg.selectAll(".profit-x-axis")
                .data([null])
                .join("g")
                .attr("class", "profit-x-axis")
                .attr("transform", `translate(${width/2},${height + 10})`)
                .transition()
                .duration(750)
                .call(
                    d3.axisBottom(xProfit)
                    .tickFormat(d => `$${d3.format(",")(d)}`)
                    .ticks(5)
                );
        
            // Add Sales and Profit axis labels
            svg.selectAll(".sales-axis-label")
                .data([null])
                .join("text")
                .attr("class", "sales-axis-label")
                .attr("x", 0)
                .attr("y", height + 50)
                .attr("text-anchor", "start")
                .style("font-size", "14px")
                .text("Sales");
        
            svg.selectAll(".profit-axis-label")
                .data([null])
                .join("text")
                .attr("class", "profit-axis-label")
                .attr("x", width)
                .attr("y", height + 50)
                .attr("text-anchor", "end")
                .style("font-size", "14px")
                .text("Profit");
        
            // Update chart title with transition
            svg.selectAll(".chart-title")
                .data([null])
                .join("text")
                .attr("class", "chart-title")
                .transition()
                .duration(750)
                .attr("x", width / 2)
                .attr("y", -20)
                .attr("text-anchor", "middle")
                .style("font-size", "16px")
                .text(`Profit and Sales by ${groupingOptions.find(d => d.value === groupingKey).label}`);
        
            // sales Bars Transition
            const salesBars = svg.selectAll(".sales-bar")
                .data(groupedData, d => d.key);
        
            
            salesBars.exit()
                .transition()
                .duration(750)
                .attr("width", 0)
                .remove();
        
            
            salesBars.enter()
                .append("rect")
                .attr("class", "sales-bar")
                .attr("x", width/2)  
                .attr("y", d => y(d.key))
                .attr("height", y.bandwidth())
                .attr("width", 0)  // Start with zero width
                .attr("fill", d => salesColor(Math.abs(d.totalSales)))
                .merge(salesBars)  // merge enter and update selections
                .transition()
                .duration(750)
                .attr("x", d => xSales(Math.abs(d.totalSales)))  // start from calculated position
                .attr("width", d => width/2 - xSales(Math.abs(d.totalSales)))  // extend to center
                .attr("fill", d => salesColor(Math.abs(d.totalSales)));
        
            // profit Bars Transition
            const profitBars = svg.selectAll(".profit-bar")
                .data(groupedData, d => d.key);
        
            // exit: Remove old bars
            profitBars.exit()
                .transition()
                .duration(750)
                .attr("width", 0)
                .remove();
        
            // enter  Update: Animate new and existing bars
            profitBars.enter()
                .append("rect")
                .attr("class", "profit-bar")
                .attr("x", width/2)  // Start from center
                .attr("y", d => y(d.key))
                .attr("height", y.bandwidth())
                .attr("width", 0)  // Start with zero width
                .attr("fill", d => profitColor(Math.abs(d.totalProfit)))
                .merge(profitBars)  // Merge enter and update selections
                .transition()
                .duration(750)
                .attr("x", width/2)  // Start from center
                .attr("width", d => xProfit(Math.abs(d.totalProfit)))  // Extend towards right
                .attr("fill", d => profitColor(Math.abs(d.totalProfit)));
        }
        
        // Initial chart rendering
        updateChart('region');
        
        // modify the initial dropdown event listener to include the dropdown's value
        dropdown.on("change", function() {
            updateChart(this.value);
        });
    } catch (error) {
        console.error('Error loading or processing data:', error);
    }
});