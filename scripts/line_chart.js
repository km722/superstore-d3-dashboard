export default class LineChart {
  constructor(container, width, height, margin) {
    //to store the width, height and margins of the chart
    this.width = width;
    this.height = height;
    this.margin = margin;
    this.container = container;
    
    //placeholder functions for interactivity (hover, click, etc)
    this.pointHover = () => {};
    this.pointOut = () => {};
    this.pointClick = () => {};

    //to calculate the actual space available for the chart after accounting for the margins.
    const innerWidth = width - margin[2] - margin[3],
          innerHeight = height - margin[0] - margin[1];
    
    //to create an SVG element to hold the chart inside the container
    this.svg = d3.select(container).append('svg')
      .classed('viz linechart', true)
      .attr('width', this.width)
      .attr('height', this.height);

    //create a group ('<g>') to hold the chart elements   
    this.chart = this.svg.append('g')
      .attr('transform', `translate(${this.margin[2]}, ${this.margin[0]})`);

    //prepare a placeholder for the data points (circles)that will be added later
    this.points = this.chart.selectAll('circle.data-point');

    //to create groups for the X and Y axes
    this.axisX = this.svg.append('g')
      .attr('transform', `translate(${this.margin[2]}, ${this.height - this.margin[1]})`);
    this.axisY = this.svg.append('g')
      .attr('transform', `translate(${this.margin[2]}, ${this.margin[0]})`);

    //add a label for the X axis
    this.labelX = this.svg.append('text')
      .attr('transform', `translate(${this.width / 2}, ${this.height - 5})`)
      //center the text horizontally
      .style('text-anchor', 'middle')
      //to make the text a bit larger
      .style('font-size', '16px')
      //to make the text bold
      .style('font-weight', 'bold')
      //to adjust the vertical position of the label
      .attr('dy', '-15px'); 

    //add a label for the Y axis, rotated 90 degreees and positioned on the left
    let yLabelPos = ((this.height - this.margin[0] - this.margin[1]) / 2) + this.margin[0];
    this.labelY = this.svg.append('text')
      .attr('transform', `translate(20, ${yLabelPos}) rotate(-90)`)
      //to center-align the text
      .style('text-anchor', 'middle')
      //to set the font size
      .style('font-size', '16px')
      //to make the text bold
      .style('font-weight', 'bold');

    //add a title to the chart, positioned at the top center
    this.title = this.svg.append('text')
    //to add CSS class
      .classed('title', true)
      .attr('transform', `translate(${this.width / 2}, ${this.margin[0] * 0.6})`)
      //to center-align the text
      .style('text-anchor', 'middle')
      //to set the font size
      .style('font-size', '24px')
      //to make the text bold
      .style('font-weight', 'bold');

    //to create a tooltip div for displaying data points details on hover
    this.tooltip = d3.select("body").append("div")
    //add CSS class
      .attr("class", "tooltip")
      //to set the position to absolute
      .style("position", "absolute")
      //to disable pointer events
      .style("pointer-events", "none")
      //to set the opacity to 0
      .style("opacity", 0)
      //to set the background color
      .style("background", "lightsteelblue")
      //add padding
      .style("padding", "5px")
      //to add border
      .style("border", "1px solid #333")
      //to add border radius
      .style("border-radius", "4px");

    //create a legend group, positioned in the top right corner
    this.legend = this.svg.append("g")
    //add CSS class
      .attr("class", "legend")
      //position legend
      .attr('transform', `translate(${this.width - 160}, 20)`);
      
    //add groups for X and Y grid lines
    this.gridLinesX = this.chart.append('g')
    //add CSS class for X grid lines
      .attr('class', 'grid-lines x-grid');
     //add CSS class for Y grid lines 
    this.gridLinesY = this.chart.append('g')
      .attr('class', 'grid-lines y-grid');
  }

  //render method to transform data into a visualisation
  render(dataset) {
    //store the dataset
    this.data = dataset;
    
    //process the data to prepare it for visualisation
    this.processData();
    
    //to set up the cordinate system
    this.updateScales();
    
    //draw axes, grid lines, and the main line chart
    this.updateAxes();
    this.updateGridLines();
    this.updateLine();
    
    //add a regression line to show trends
    this.updateRegressionLine();
    
    //add legend and event listeners for interactivity
    this.updateLegend();
    this.updateEvents();
    
    //return the chart instance for method chaining
    return this;
  }
  
  //group and summarize the data by time periods
  processData() {
    //aggregate data by month using d3.rollup
    this.aggregatedData = d3.rollup(
      this.data,
      //sum sales for each month
      v => d3.sum(v, d => d.sales || 0),
      d => {
        const date = d.orderDate;
        //group by month
        return d3.timeMonth(date);
      }
    );
    
    //convert the aggregated data to an array of objects
    this.chartData = Array.from(this.aggregatedData, ([date, value]) => {
      return { date, value };
    });
    
    //sort the data by date to ensure chronological order
    this.chartData.sort((a, b) => a.date - b.date);
  }
  
  //set up scales for mapping data to pixel coordinates
  updateScales() {
    const innerWidth = this.width - this.margin[2] - this.margin[3];
    const innerHeight = this.height - this.margin[0] - this.margin[1];
    
    //X scale maps dates to horizontal positions
    this.xScale = d3.scaleTime()
      //set domain to date range
      .domain(d3.extent(this.chartData, d => d.date))
      //map to inner width
      .range([0, innerWidth]);
      
    //Y scale maps values to vertical positions
    this.yScale = d3.scaleLinear()
      //set domain to value range
      .domain([0, d3.max(this.chartData, d => d.value) * 1.1])
      //map to inner height
      .range([innerHeight, 0]);
  }
  
  //draw axes to help read the chart
  updateAxes() {
    //create X axis with the time based ticks
    const xAxis = d3.axisBottom(this.xScale)
      //show ticks every 2 months
      .ticks(d3.timeMonth.every(2))
      //format the date as "YYYY-MM"
      .tickFormat(d3.timeFormat('%Y-%m'));
     
     //create Y axis with linear ticks 
    const yAxis = d3.axisLeft(this.yScale)
      //show 5 ticks
      .ticks(5)
      //format ticks with commas
      .tickFormat(d => d3.format(',.0f')(d));
      
    //render the X axis
    this.axisX.call(xAxis)
      .selectAll('text')
      //rotate the labels for better readability
      .attr('transform', 'rotate(-45)')
      //align rotated text
      .attr('text-anchor', 'end');
     //render the Y axis 
    this.axisY.call(yAxis);
  }
  
  //add grid lines for better readability
  updateGridLines() {
    const innerWidth = this.width - this.margin[2] - this.margin[3];
    const innerHeight = this.height - this.margin[0] - this.margin[1];
    
    //to add vertical grid lines aligned eith X axis ticks
    this.gridLinesX.selectAll('.grid-line')
      //set the data to X axis ticks
      .data(this.xScale.ticks(d3.timeMonth.every(2)))
      //bind data to line elements
      .join('line')
      //add CSS class
      .attr('class', 'grid-line')
      //set the start point of the line
      .attr('y1', 0)
      //set the end point of the line
      .attr('y2', innerHeight)
      //position at tick
      .attr('x1', d => this.xScale(d))
      //position at tick
      .attr('x2', d => this.xScale(d));
      
    //add horizontal grid lines aligned with Y ticks
    this.gridLinesY.selectAll('.grid-line')
    //set the data to Y axis ticks
      .data(this.yScale.ticks(5))
      //bind data to line elements
      .join('line')
      //add CSS class
      .attr('class', 'grid-line')
      //set the start point of the line
      .attr('x1', 0)
      //set the end point of the line
      .attr('x2', innerWidth)
      //position at tick
      .attr('y1', d => this.yScale(d))
      //position at tick
      .attr('y2', d => this.yScale(d));
  }
  
  //draw the main line connecting data points
  updateLine() {
    //to createa a line generator function
    const line = d3.line()
      //map date to X position
      .x(d => this.xScale(d.date))
      //map value to Y position
      .y(d => this.yScale(d.value));
      
    //add the line path to the chart
    this.chart.selectAll('.sales-line')
      //bind data to the path
      .data([this.chartData])
      //create or update the path
      .join('path')
      //add CSS class
      .attr('class', 'sales-line')
      //set the path data
      .attr('d', line);
      
    //add data points
    this.points = this.chart.selectAll('.data-point')
      //bind data to circles
      .data(this.chartData)
      //create or update circles
      .join('circle')
      //add CSS class
      .attr('class', 'data-point')
      //set the X position
      .attr('cx', d => this.xScale(d.date))
      //set the Y position
      .attr('cy', d => this.yScale(d.value))
      //set the radius
      .attr('r', 5);
  }
  
  // add a linear regression line to show trends
  updateRegressionLine() {
    //calculate slope and intercept for the regression line
    const { slope, intercept } = this.linearRegression();
    
    //generate points for the regression line
    const regressionLine = [];
    //get date range
    const xExtent = d3.extent(this.chartData, d => d.date.getTime());
    
    //add start and end points to the regression line
    regressionLine.push({
      date: new Date(xExtent[0]),
      //calculate Y value 
      value: this.regressionValue(xExtent[0], slope, intercept)
    });
    
    regressionLine.push({
      date: new Date(xExtent[1]),
      //calculate Y value
      value: this.regressionValue(xExtent[1], slope, intercept)
    });
    
    //create line generator for the regression line
    const line = d3.line()
      //map date to X position
      .x(d => this.xScale(d.date))
      //map value to Y position
      .y(d => this.yScale(d.value));
      
    //add the regression line
    this.chart.selectAll('.regression-line')
      //bind data to the path
      .data([regressionLine])
      //create or update the path
      .join('path')
      //add CSS class
      .attr('class', 'regression-line')
      //set the path data
      .attr('d', line);
  }
  
  //calculate linear regression coefficients
  linearRegression() {
    //calculate mean of X values
    const xMean = d3.mean(this.chartData, d => d.date.getTime());
    //calculate mean of Y values
    const yMean = d3.mean(this.chartData, d => d.value);
    
    //calculate slope and intercept using least squares method
    let numerator = 0;
    let denominator = 0;
    
    this.chartData.forEach(d => {
      const x = d.date.getTime();
      const y = d.value;
      
      numerator += (x - xMean) * (y - yMean);
      denominator += Math.pow(x - xMean, 2);
    });
    
    //calculate slope
    const slope = numerator / denominator;
    //calculate intercept
    const intercept = yMean - slope * xMean;
    
    return { slope, intercept };
  }
  
  //calculate y value for regression line at a given x
  regressionValue(x, slope, intercept) {
    //Y = mX + b
    return slope * x + intercept;
  }
  
  //add a legend to explain what lines and points represent
  updateLegend() {
    //define legend items (labels, colors and types)
    const legendData = [
      { label: 'Actual Sales', color: 'steelblue', type: 'line-point' },
      { label: 'Trend Line', color: '#FF4136', type: 'line' }
    ];
    
    //clear any existing legend items
    this.legend.selectAll('*').remove();
    
    //add new legend items
    legendData.forEach((d, i) => {
      const legendRow = this.legend.append('g')
        //position each row
        .attr('transform', `translate(0, ${i * 25})`);
      
      if (d.type === 'line-point') {
        //add a line and a circle for the legend item
        legendRow.append('line')
          //set the start point
          .attr('x1', 0)
          //vertical position of the line
          .attr('y1', 9)
          //set the end point
          .attr('x2', 30)
          //vertical position of the line
          .attr('y2', 9)
          //set the line color
          .style('stroke', d.color)
          //set the line width
          .style('stroke-width', 2);
          
        legendRow.append('circle')
          //center of the circle
          .attr('cx', 15)
          //vertical position of the circle
          .attr('cy', 9)
          //set the radius
          .attr('r', 5)
          //set the fill color
          .style('fill', d.color);
      } else {
        //add just a line for "Trend Line" 
        legendRow.append('line')
          //set the start point
          .attr('x1', 0)
          //vertical position of the line
          .attr('y1', 9)
          //set the end point
          .attr('x2', 30)
          //vertical position of the line
          .attr('y2', 9)
          //set the line color
          .style('stroke', d.color)
          //set the line width
          .style('stroke-width', 2);
      }
      
      //add text label for the legend item
      legendRow.append('text')
        //position the text to the right of the line/circle
        .attr('x', 40)
        //vertical position of the text
        .attr('y', 9)
        //adjust the vretical alignemnt
        .attr('dy', '0.32em')
        //set the font size
        .style('font-size', '14px')
        //set the label text
        .text(d.label);
    });
  }
  
  //add interactivity to the chart
  updateEvents() {
    //add hover effects to the data points
    this.points
      .on('mouseover', (e, d) => {
        //highlight the  hovered point
        d3.select(e.currentTarget).classed("highlighted", true);
        //show the tooltip
        this.tooltip.transition().duration(200).style("opacity", 0.9);
        
        //format the date and value for the tooltip
        const formatter = d3.timeFormat('%d-%m-%Y');
        const valueFormatter = d3.format('$,.2f');

        //set the tooltip content  
        this.tooltip.html(`
          <div class="tooltip-date">${formatter(d.date)}</div>
          <div>Sales: ${valueFormatter(d.value)}</div>
        `)
          //position the tooltip near the mouse 
          .style("left", (e.pageX + 5) + "px")
          //position the tooltip near the mouse
          .style("top", (e.pageY - 28) + "px");
         
        //call the custom hover handler if provided  
        this.pointHover(e, d);
      })
      .on('mousemove', (e, d) => {
        //move the tooltip with the mouse
        this.tooltip
          .style("left", (e.pageX + 5) + "px")
          .style("top", (e.pageY - 28) + "px");
      })
      .on('mouseout', (e, d) => {
        //remove the highlight and hide the point
        d3.select(e.currentTarget).classed("highlighted", false);
        this.tooltip.transition().duration(500).style("opacity", 0);
        //call the custom mouse-out handler if provided
        this.pointOut(e, d);
      })
      .on('click', (e, d) => {
        //call the custom click handler if provided
        this.pointClick(e, d);
      });
  }
  
  //to create a dropdown to filter by country
  createCountryDropdown(countries) {
    //find the chart container in DOM
    const chartContainer = document.querySelector(this.container);
    if (!chartContainer) {
      console.error("Container not found:", this.container);
      return;
    }
    
    //to reemove any existing dropdown to avoid duplictes
    const existingDropdown = chartContainer.querySelector('.country-dropdown-container');
    if (existingDropdown) {
      existingDropdown.remove();
    }
    
    //create a dropdown container element
    const dropdownDiv = document.createElement('div');
    dropdownDiv.className = 'country-dropdown-container';
    dropdownDiv.style.position = 'relative';
    dropdownDiv.style.float = 'right';
    dropdownDiv.style.marginTop = '15px';
    dropdownDiv.style.marginRight = '15px';
    dropdownDiv.style.marginBottom = '10px';
    dropdownDiv.style.zIndex = '100';
    dropdownDiv.style.background = 'white';
    dropdownDiv.style.padding = '5px 10px';
    dropdownDiv.style.borderRadius = '4px';
    dropdownDiv.style.boxShadow = '0 1px 3px rgba(0,0,0,0.2)';
    
    //to add label for the dropdown
    const label = document.createElement('label');
    label.setAttribute('for', 'country-select');
    label.textContent = 'Country: ';
    label.style.marginRight = '5px';
    label.style.fontWeight = 'bold';
    
    //to create the dropdown select element
    const select = document.createElement('select');
    select.id = 'country-select';
    select.className = 'country-dropdown';
    select.style.padding = '4px';
    select.style.minWidth = '180px';
    
    //add 'All' option to the dropdown
    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = 'All';
    select.appendChild(allOption);
    
    //add each country as an option in the dropdown
    countries.forEach(country => {
      const option = document.createElement('option');
      option.value = country;
      option.textContent = country;
      select.appendChild(option);
    });
    
    //assemble the dropdown and add it to the chart container
    dropdownDiv.appendChild(label);
    dropdownDiv.appendChild(select);
    
    chartContainer.insertBefore(dropdownDiv, chartContainer.firstChild);
    
    //return the dropdown for event binding
    return d3.select(select);
  }
  
  //to set the chart title
  setTitle(text) {
    this.title.text(text);
    //return the chart instance for method chaining
    return this;
  }
  
  // to set axis labels
  setLabels(labelX, labelY) {
    this.labelX.text(labelX);
    this.labelY.text(labelY);
    //return the chart instance for method chaining
    return this;
  }
  
  //to set a custom handler for when points are hovered
  setPointHover(f = () => {}) {
    this.pointHover = f;
    //update event listeners
    this.updateEvents();
    //return the chart instance for method chaining
    return this;
  }
  
  //to set a custom handler for when hover ends
  setPointOut(f = () => {}) {
    this.pointOut = f;
    //update the event listeners
    this.updateEvents();
    //return the chart instance for method chaining
    return this;
  }
  
  //to set a custom handler for when points are clicked
  setPointClick(f = () => {}) {
    this.pointClick = f;
    //update the event listeners
    this.updateEvents();
    //return the chart instance for method chaining
    return this;
  }
  
  //highlight specific data points on the chart
  highlightPoints(dates = []) {
    //remove highlights from all points
    this.points.classed('highlighted', false);
    //highligh only the points that match the given dates
    this.points
      .filter(d => dates.some(date => d.date.getTime() === date.getTime()))
      .classed('highlighted', true);
    //return the chart instance for method chaining
    return this;
  }
}

// Add initialization code at the bottom of the same file
document.addEventListener('DOMContentLoaded', async function() {
// Check if the line chart container exists
if (document.getElementById('line-chart')) {
  try {
    // Load the CSV file
    const data = await d3.csv('data/d3_ready_dataset_final.csv');
    
    // Parse the data
    const processedData = parseData(data);
    
    // Create line chart with larger dimensions
    const lineChart = new LineChart('#line-chart', 1200, 600, [60, 80, 180, 120]);
    lineChart
      .setTitle("Profit Trends Over Time")
      .setLabels("Time Period", "Profit ($)")
      .render(processedData);
      
    // Add country filter dropdown
    const countries = [...new Set(processedData.map(d => d.country).filter(Boolean))].sort();
    lineChart.createCountryDropdown(countries).on('change', function() {
      const selectedCountry = this.value;
      let filteredData = processedData;
      
      if (selectedCountry !== 'all') {
        filteredData = processedData.filter(d => d.country === selectedCountry);
      }
      
      lineChart.render(filteredData);
    });
    
  } catch (err) {
    console.error("Error initializing line chart:", err);
  }
}
});

// Data parsing function - consistent with other chart components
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