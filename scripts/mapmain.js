'use strict';


// importing choroplethmap from map.js
import choroplethmap from "./map.js";

// Function to parse the dataset
function parseData(data) {
    //standardizing country names
    const countrynamefix = {
        'united_states': 'United States of America',
        "cote_d'ivoire": "Côte d'Ivoire",
        "congo_democratic_republic_of_the": "Democratic Republic of the Congo",
        "central_african_republic": "Central African Rep.",
        "democratic_republic_of_the_congo":"Dem. Rep. Congo",
        "czech_republic":"Czechia",
        
    };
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
        //standardising country names using the mapping object created above by replacing underscores and capitalizing the first letter of each word
        country: countrynamefix[d.Country.toLowerCase()] || d.Country.replace(/_/g, ' ').replace(/\b\w/g, char => char.toUpperCase()), // Replace underscores and capitalize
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

// async func to handle loading countries dataset and global superstore dataset
async function sales_map() {
    try {
        // Load TopoJSON countries data
        const topojsonData = await d3.json('./data/countries.json');
        const countries = topojson.feature(topojsonData, topojsonData.objects.countries);
        
        // loading sales data
        const salesdata = await d3.csv('./data/d3_ready_dataset_final.csv');
        const processedData = parseData(salesdata);
        
        // creating map object map object
        const world_map = new choroplethmap('#map1', {
            width: 1000,
            height: 800
        });
        
        // rendering the map using base map func
       world_map.baseMap(countries, processedData, {
        //using built in projection for world map
            projection: d3.geoNaturalEarth1,
            // setting color scheme to interpolateBlues
            colorScheme: d3.interpolateBlues
        });
        
        //for tracking errors
    } catch (error) {
        console.error('error', error);
    }
}

sales_map();