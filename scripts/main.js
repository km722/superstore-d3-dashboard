"use strict";
import BarChart from './barChart.js';
import DonutChart from './donutChart.js';
import GaugeChart from './gaugeChart.js';


let globalData;
//sample data in case of error in loading dataset
const sampleData = {
  aggregatedOP: [
    ["Critical", 250],
    ["High", 220],
    ["Medium", 180],
    ["Low", 150]
  ],
  aggregatedCat: [
    ["Furniture", 210],
    ["Technology", 280],
    ["Office Supplies", 170],
    ["Appliances", 190]
  ],
  aggregatedDonut: [
    ["Standard Class", 5.2],
    ["Second Class", 3.8],
    ["First Class", 2.1],
    ["Same Day", 0.5]
  ],
  avgProfitMargin: 0.05,
  avgShippingDelay: 3.2
};
//defining variables to for order prioroty and product categories and setting to null
let selectedOP = null, selectedCat = null;

//loading the dom bfefore script load
document.addEventListener('DOMContentLoaded', async function() {
  try {
    try {
      //loading the global superstore dataset
      const data = await d3.csv('data/d3_ready_dataset_final.csv');
      //parsing dttaset for use
      globalData = parseData(data);
      //aggregating data for order priority 
      sampleData.aggregatedOP = d3.rollups(globalData, v => d3.mean(v, d => d.profit), d => d.orderPriority)
        .map(d => [d[0], d[1]]);
      sampleData.aggregatedOP.sort((a, b) => b[1] - a[1]);
      //aggreagting data for product category 
      sampleData.aggregatedCat = d3.rollups(globalData, v => d3.mean(v, d => d.profit), d => d.category)
        .map(d => [d[0], d[1]]);
      sampleData.aggregatedCat.sort((a, b) => b[1] - a[1]);
      //aggregating data for donut chart
      sampleData.aggregatedDonut = d3.rollups(globalData, v => d3.mean(v, d => d.shippingDelay), d => d.shipMode)
        .map(d => [d[0], d[1]]);
      
        //getting the avg profit margin and shipping delay
      sampleData.avgProfitMargin = d3.mean(globalData, d => d.profitMargin);
      sampleData.avgShippingDelay = d3.mean(globalData, d => d.shippingDelay);
      //if loading fails this error comes
    } catch (error) {
      console.warn("Couldn't load CSV data, using sample data instead:", error);
    }
    //sitialising chart variables
    let barChart1, barChart2, shipModeDonut, profitMarginGauge, shippingDelayGauge;
    
    //initialising the order priority barchart
    if (document.getElementById('bar-chart1')) {
      //initialising barchart object 
      barChart1 = new BarChart('div#bar-chart1', 900, 500, [40, 50, 140, 100]);
      barChart1
      //setting label
        .setLabels("Average Profit ($)", "Order Priority")
        //setting title
        .setTitle("Order Priority - Average Profit")
        //setting click events
        .setBarClick((e, d) => {
          console.log('Clicked Order Priority:', d[0], 'Profit Value:', d[1]);
          
          
          if (selectedOP === d[0]) {
            
            selectedOP = null;
            barChart1.render(sampleData.aggregatedOP);
            if (barChart2) barChart2.render(sampleData.aggregatedCat);
            //resetting gauge to show avg profit margin
            if (profitMarginGauge) profitMarginGauge.update(sampleData.avgProfitMargin);
            //resetting gaugeto show avg shipping delay
            if (shippingDelayGauge) shippingDelayGauge.update(sampleData.avgShippingDelay);
          } else {
            selectedOP = d[0];
            
            if (globalData) {
              //filtering for selceted order priority
              let filtered = globalData.filter(x => x.orderPriority === d[0]);
              //aggregating data for product category
              let agg = d3.rollups(filtered, v => d3.mean(v, d => d.profit), d => d.category)
                .map(d => [d[0], d[1]]);
              agg.sort((a, b) => b[1] - a[1]);
              //getting the filtered profit margin and delay
              const filteredProfitMargin = d3.mean(filtered, d => d.profitMargin);
              const filteredShippingDelay = d3.mean(filtered, d => d.shippingDelay);
              
              //updating the gauges with filtered data
              if (profitMarginGauge) profitMarginGauge.update(filteredProfitMargin);
              if (shippingDelayGauge) shippingDelayGauge.update(filteredShippingDelay);
              
              //highlighting the selected bar
              barChart1.highlightBars([d[0]]);
              if (barChart2) barChart2.render(agg);
            } else {
              //highlighting bar if data not available
              barChart1.highlightBars([d[0]]);
            }
            
            selectedCat = null;
          }
        })
        .render(sampleData.aggregatedOP);
    }
    //initialising the second chart 
    if (document.getElementById('bar-chart2')) {
      barChart2 = new BarChart('div#bar-chart2', 900, 500, [40, 50, 140, 120]);
      //setting scales
      barChart2.updateScales = function(data) {
        let chartWidth = this.width - this.margin[2] - this.margin[3],
            chartHeight = this.height - this.margin[0] - this.margin[1];
      
        this.scaleX = d3.scaleLinear()
          .domain([0, d3.max(data, d => d[1])])
          .range([0, chartWidth]);
        this.scaleY = d3.scaleBand()
          .domain(data.map(d => d[0]))
          .range([chartHeight, 0])
          .padding(0.1);
        this.colorScale = d3.scaleOrdinal()
          .domain(data.map(d => d[0]))
          .range(d3.schemeCategory10);
      };
      //setting title labels click event
      barChart2
        .setLabels("Average Profit ($)", "Product Category")
        .setTitle("Product Category - Average Profit")
        .setBarClick((e, d) => {
          console.log('Clicked Product Category:', d[0], 'Profit Value:', d[1]);
          
          if (selectedCat !== d[0]) {
            selectedCat = d[0];
            
            if (globalData) {
              //fiiltering for selected category
              let filtered = globalData.filter(x => x.category === d[0]);
              let agg = d3.rollups(filtered, v => d3.mean(v, d => d.profit), d => d.orderPriority)
                .map(d => [d[0], d[1]]);
              agg.sort((a, b) => b[1] - a[1]);
              //getting the filtered profit margin and shipping delay
              const filteredProfitMargin = d3.mean(filtered, d => d.profitMargin);
              const filteredShippingDelay = d3.mean(filtered, d => d.shippingDelay);
              
              //updating gauge with filtered data
              if (profitMarginGauge) profitMarginGauge.update(filteredProfitMargin);
              if (shippingDelayGauge) shippingDelayGauge.update(filteredShippingDelay);
              
              //highlighting the selected bar
              if (barChart1) barChart1.render(agg);
              barChart2.highlightBars([d[0]]);
              selectedOP = null;
            } else {
              barChart2.highlightBars([d[0]]);
            }
          }
        })
        .render(sampleData.aggregatedCat);
    }
    
    //setting double click event for bar chart 2
    if (barChart2 && document.getElementById('bar-chart2')) {
      barChart2.svg.selectAll('rect.bar')
        .on("dblclick", (e, d) => {
          selectedCat = null;
          barChart2.render(sampleData.aggregatedCat);
          if (barChart1) barChart1.render(sampleData.aggregatedOP);
          
          if (profitMarginGauge) profitMarginGauge.update(sampleData.avgProfitMargin);
          if (shippingDelayGauge) shippingDelayGauge.update(sampleData.avgShippingDelay);
        });
    }
    
    //initialising the donut chart
    if (document.getElementById('donut-chart')) {
      shipModeDonut = new DonutChart('div#donut-chart', 800, 500, [55, 5, 50, 80])
        .render(sampleData.aggregatedDonut)
        .setTitle("Average Shipping Delay by Ship Mode")
        .setSliceHover((e, d) => {
          console.log("Slice hovered:", d.data[0]);
        })
        .setSliceOut((e, d) => {})
        .setSliceClick((e, d) => {
          console.log("Slice clicked:", d.data[0]);
          
          if (globalData) {
            //filtering for selected ship mode
            let filtered = globalData.filter(x => x.shipMode === d.data[0]);
            //aggregating filtered data for order priority
            const filteredProfitMargin = d3.mean(filtered, d => d.profitMargin);
            const filteredShippingDelay = d.data[1];
            //updating gauges with filtered values
            if (profitMarginGauge) profitMarginGauge.update(filteredProfitMargin);
            if (shippingDelayGauge) shippingDelayGauge.update(filteredShippingDelay);
          }
          //highlighting selected slice
          shipModeDonut.highlightSlices([d.data[0]]);
        });
    }
    //initializing gauge chart
    if (document.getElementById('gauge-chart1')) {
      profitMarginGauge = new GaugeChart('#gauge-chart1', 400, 300, [30, 50, 30, 30])
        .setRange(0, 0.10)
        .setThresholds([0.03, 0.06])
        .setColors(['#d9534f', '#f0ad4e', '#5cb85c'])
        .setMultiplier(100)
        .setTitle("Profit Margin Performance")
        .setLabel("Percent (%)")
        .render(sampleData.avgProfitMargin);
    }//initializing other gauge chart
    
    if (document.getElementById('gauge-chart2')) {
      shippingDelayGauge = new GaugeChart('#gauge-chart2', 400, 300, [30, 50, 30, 30])
        .setRange(0, 8)
        .setThresholds([2, 4])
        .setColors(['#5cb85c', '#f0ad4e', '#d9534f'])
        .setMultiplier(1)
        .setTitle("Shipping Delay")
        .setLabel("Days")
        .render(sampleData.avgShippingDelay);
    }
    
  } catch (err) {
    console.error("Error initializing visualizations:", err);
  }
});
//Function to parse data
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
    orderQuarter: +d.Order_Date_Quarter,
    shippingDelay: +d.Shipping_Delay
  }));
}