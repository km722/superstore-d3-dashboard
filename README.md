# Global Superstore Dashboard

This project implements an interactive dashboard for visualizing global supply chain data, providing insights into sales, profit, and operational metrics across regions, product categories, and customer segments.

## Project Structure

### Complete Directory Structure

/
├── data/
│   ├── countries.json                  # GeoJSON file for choropleth map
│   └── d3_ready_dataset_final.csv      # Main dataset for all visualizations
│
├── libs/
│   └── d3/
│       ├── d3.v7.min.js                # Core D3 library
│       ├── d3-geo-projection.v4.min.js # Advanced geo projections
│       ├── topojson-client.v3.min.js   # TopoJSON processing
│       └── LICENSE                     # License information
│
├── scripts/
│   ├── barChart.js                     # Bar chart component
│   ├── butterfly.js                    # Butterfly chart visualization
│   ├── dashboard.js                    # Dashboard controller
│   ├── donutChart.js                   # Donut chart component
│   ├── gaugeChart.js                   # Gauge chart component
│   ├── line_chart.js                   # Line chart with trend line
│   ├── main.js                         # Main integration script
│   ├── map.js                          # Choropleth map component
│   ├── mapmain.js                      # Map initialization
│   ├── scatter.js                      # Scatter plot visualization
│   └── stacked_bar.js                  # Stacked bar chart visualization
│
├── styles/
│   ├── barChart.css                    # Bar chart styles
│   ├── donutChart.css                  # Donut chart styles
│   ├── gaugeChart.css                  # Gauge chart styles
│   ├── line_chart.css                  # Line chart styles
│   ├── main.css                        # Main styles and variables
│   ├── mainmap.css                     # Map container styles
│   ├── map.css                         # Choropleth map styles
│   └── size-fixes.css                  # Responsive sizing adjustments
│
├── index.html                          # Main entry point
└── README.md                           # Project documentation


## Data Directory
- countries.json - GeoJSON file containing geographical data for rendering the choropleth map
- d3_ready_dataset_final.csv - Main dataset used for all visualizations, including fields like Order_Date, Profit, Sales, and Shipping_Delay

## Libraries Directory (libs/d3/)
- d3.v7.min.js - Core D3 data visualization library (v7)
- d3-geo-projection.v4.min.js - Advanced geographical projection library for choropleth maps
- topojson-client.v3.min.js - Library for working with TopoJSON geographical data formats
- LICENSE - License information for the D3 libraries

## Scripts (JavaScript Modules)
- barChart.js - Class for creating interactive bar chart visualizations
  - Dependency: d3.v7.min.js, main.js
- butterfly.js - Script for creating butterfly charts comparing sales and profit metrics
  - Dependency: d3.v7.min.js
- dashboard.js - Manages interactions between choropleth map and donut chart
  - Dependency: map.js, donutChart.js
- donutChart.js - Class for creating interactive donut chart visualizations
  - Dependency: d3.v7.min.js
- gaugeChart.js - Class for creating gauge chart visualizations for KPI metrics
  - Dependency: d3.v7.min.js
- line_chart.js - Class for creating line charts with trend lines showing profit trends over time
  - Dependency: d3.v7.min.js
- main.js - Main script integrating bar charts, gauge charts, and donut charts
  - Dependencies: barChart.js, donutChart.js, gaugeChart.js
- map.js - Class for implementing choropleth map functionality
  - Dependencies: d3-geo-projection.v4.min.js, topojson-client.v3.min.js
- mapmain.js - Script handling rendering of the choropleth map
  - Dependencies: map.js, d3-geo-projection.v4.min.js, topojson-client.v3.min.js
- scatter.js - Script for creating scatter plot visualizations (discount vs. profit)
  - Dependency: d3.v7.min.js
- stacked_bar.js - Script for creating stacked bar chart visualizations (profit by segment)
  - Dependency: d3.v7.min.js

## Styles (CSS)
- barChart.css - Styles for bar chart visualizations
- donutChart.css - Styles for donut chart visualizations
- gaugeChart.css - Styles for gauge chart visualizations
- line_chart.css - Styles for line chart visualizations and trend lines
- main.css - Main stylesheet with global styles, layout, and theme variables
- mainmap.css - Styles for map container and legend
- map.css - Styles for choropleth map elements
- size-fixes.css - Responsive sizing adjustments for various chart components

## Visualization Components

### Choropleth Map
The map visualization displays global sales distribution, with interactive features:
- Color intensity shows sales magnitude across regions

### Line Chart
Shows profit trends over time with:
- Monthly aggregated data points
- Regression trend line in red
- Country filter dropdown for targeted analysis

### Butterfly Chart
Compares sales and profit metrics across:
- Regions
- Product categories
- Customer segments
- Uses diverging bars for visual comparison
- Animated graph transitions

### Bar Charts
- Order Priority bar chart showing profit by its priority level
- Product Category bar chart showing category profitability
- Interactive filtering between charts

### Donut Chart
Displays shipping mode distribution with:
- Percentage breakdowns
- Interactive hover effects
- Dynamic filtering from map clicks

### Gauge Charts
Display KPI metrics:
- Profit margin performance
- Shipping delay metrics
- Dynamic updates based on selections

### Stacked Bar Chart
Shows profit breakdown by customer segment across product categories

### Scatter Plot
Visualizes relationship between discount rates and profitability

## Technical Implementation

Most visualization is implemented as a reusable class or module with:
- Constructor for initialization
- Render method for visualization
- Update methods for data changes
- Event handlers for interactivity

The visualizations use D3.js data joins pattern for:
- Entering new elements
- Updating existing elements
- Removing old elements
- Transitioning between states

## Component Interactions and Data Flow

1. *Direct Function Calls*: Components like barChart call other components' like gauge charts when user interactions occur
2. *Event Listeners*: Components listen for user interactions like clicks and filter accordingly
3. *Data Sharing*: Multiple visualizations use the same dataset with different aggregations

For example:
- Clicking a country on the map filters the donut chart to show shipping modes for that country
- Clicking a bar in the Order Priority chart updates the Product Category chart and gauge metrics
- Selecting a product category updates Order Priority data and metrics





## Key Dependencies

- *D3.js* - Core visualization library for all charts
- *D3-Geo-Projection* - Advanced geographical projections for maps
- *TopoJSON* - Efficient encoding of geographic data
- *Font Awesome* - Icons and UI elements

## Running the Project

Using Visual Studio Code:
1. Right-click on index.html and select "Open with Live Server"

Alternatively:
2. Navigate to the project directory in terminal and enter npx live-server