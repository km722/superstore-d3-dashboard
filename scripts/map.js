'use strict';

//Defining ranges for legend
const salesRanges = [
    { range: '0-0.5M', color: '#f7fbff' },
    { range: '0.5M-1M', color: '#c6dbef' },
    { range: '1M-1.5M', color: '#6baed6' },
    { range: '1.5M-2M', color: '#2171b5' },
    { range: '2M-10M', color: '#08306b' }
];
//defining class choroplethmap
export default class choroplethmap {
    constructor(container, options = {}) {
        const { width = 1000, height = 800 } = options;
        this.width =options. width;
        this.height = options.height;
        this.selector = container;
        this.onCountryClick = null;


        // setting up svg container for visualisation
        this.svg = d3.select(container).append('svg')
            .classed('viz map', true)
            .attr('width', width)
            .attr('height', height);

        // creating group for base map
        this.mapGroup = this.svg.append('g')
            .classed('map', true);

        // tooltip for displaying sales for each country
        this.tooltip = d3.select(container)
            .append('div')
            .attr('class', 'tooltip')
            .style('position', 'absolute')
            .style('background-color', 'white')
            .style('border-radius', '5px')
            .style('pointer-events', 'none');

        // Setting the zoom
        this.#setZoom();
    }
    // function to manage zoom behavior
    #setZoom() {
        this.zoom = d3.zoom()
            .extent([[0,0], [this.width,this.height]])
            .translateExtent([[0,0], [this.width,this.height]])
            .scaleExtent([1,8])
            .on('zoom', ({transform}) => {
                this.mapGroup.attr('transform', transform);
                if (this.pointGroup) {
                    this.pointGroup.attr('transform', transform);
                }
            });
            //calling zoom on svg element
        this.svg.call(this.zoom);
    }
    
//function to render base map taking input regions for countries, data for sales and options for projection, color scheme and default color
    baseMap(regions = [], data = [], options = {}) {
        const { 
            projection = d3.geoNaturalEarth1, 
            colorScheme = d3.interpolateBlues,
            defaultColor = '#f0f0f0' // Color for countries with no data
        } = options;
        // countries.json ,geo data containing region shapes
        this.regions = regions;
        //data of global superstore
        this.data = data;

        // calculating total sales by country
        this.salesByCountry = d3.rollup(
            data, 
            v => d3.sum(v, d => d.sales), 
            d => d.country
        );
        this.addLegend();
        
        // rendering the map with the specified projection
        this.#renderMap(projection, colorScheme, defaultColor);
        return this;
    }
    //function to add legend to the map
    addLegend() {
        const legendGroup = this.svg.append('g')
            .attr('class', 'legend')
            .attr('transform', `translate(${this.width - 150}, 50)`); // Adjust position
    
        // adding legend title
        legendGroup.append('text')
            .attr('x', 0)
            .attr('y', -10)
            .attr('font-size', '14px')
            .attr('font-weight', 'bold')
            .text('Total Sales ($)');
    
        // adding the individual values for range
        const legenditem = legendGroup.selectAll('.legend-item')
            .data(salesRanges)
            .enter()
            .append('g')
            .attr('class', 'legend-item')
            .attr('transform', (d, i) => `translate(0, ${i * 25})`);
    
        // adding colr of legend for each item in rectangle corresponding range
        legenditem.append('rect')
            .attr('width', 20)
            .attr('height', 20)
            .attr('fill', d => d.color)
            .attr('stroke', '#000');
    
        // adding txt lanel
        legenditem.append('text')
            .attr('x', 30)
            .attr('y', 15)
            .attr('font-size', '12px')
            .text(d => d.range);
    }
   
   
    //function to render map taking input projection, color scheme and default color
    #renderMap(projection, colorScheme, defaultColor) {
        // creating map projection 
        this.projection = projection()
            .fitSize([this.width, this.height], this.regions);

        // creating a path generator
        this.pathGen = d3.geoPath()
            .projection(this.projection);

        // creating color scale
        const salesValues = Array.from(this.salesByCountry.values());
        this.colorScale = d3.scaleSequential(colorScheme)
            .domain([0, d3.max(salesValues)]);

        // renderering countries and adding path for each region
        this.mapGroup.selectAll('path')
            .data(this.regions.features)
            .join('path')
            .attr('d', this.pathGen)
            .attr('fill', d => {
                const countryName = d.properties.name;
                const sales = this.salesByCountry.get(countryName);
                return sales !== undefined ? this.colorScale(sales) : defaultColor;
            })
            //styles for each region
            .attr('stroke', '#fff') 
            .attr('stroke-width', 0.5)
            .attr('class', 'region') 
            //when mouse is over a country
            .on('mouseover', (event, d) => {
                d3.select(event.target)
                    .attr('stroke', '#000')
                    .attr('stroke-width', 1.5);

                const countryname = d.properties.name;
                const sales = this.salesByCountry.get(countryname) || 0;
               //adding tooltip for displaying sales for each country whem mouse hovers over country
                this.tooltip
                    .style('opacity', 1)
                    .html(`
                        <strong>${countryname}</strong><br>
                        Total Sales: $${sales.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                        })}
                    `)
                    //setting tooltip pos relative to mouse pos
                    .style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 28) + 'px');
            })
            //when mouse hovers out of country
            .on('mouseout', (event, d) => {
                d3.select(event.target)
                    .attr('stroke', '#fff')
                    .attr('stroke-width', 0.5);

                this.tooltip.style('opacity', 0);
            })
            
    }
}