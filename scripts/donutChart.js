export default class DonutChart {
  //initialise constructor
    constructor(container, width, height, margin) {
      this.width = width;
      this.height = height;
      this.margin = margin;
      //event handler for interaction
      this.sliceHover = () => {};
      this.sliceOut = () => {};
      this.sliceClick = () => {};
      //getting inner dimensions
      const innerWidth = width - margin[2] - margin[3],
            innerHeight = height - margin[0] - margin[1],
            size = Math.min(innerWidth, innerHeight);
      
      const verticalOffset = 30;
  //creating svg container for visualisation
      this.svg = d3.select(container).append('svg')
        .attr('width', width)
        .attr('height', height)
        .classed('viz donutchart', true);
  
      this.chart = this.svg.append('g')
        .attr('transform', `translate(${margin[2] + innerWidth / 2}, ${margin[0] + innerHeight / 2 + verticalOffset})`);
  //calculating angle for slices 
      this.pie = d3.pie()
        .sort(null)
        .padAngle(0.02)
        .value(d => d[1]);
  //arc generator for slices
      this.arc = d3.arc()
        .outerRadius(size / 2 - 30)
        .innerRadius(size / 4);
  //hover effects of arc
      this.arcHover = d3.arc()
        .outerRadius((size / 2 - 30) * 1.08)
        .innerRadius(size / 4 * 0.95);
  //arc label
      this.labelArc = d3.arc()
        .innerRadius(size / 2 - 10)
        .outerRadius(size / 2 + 50);
  //adding a title
      this.title = this.svg.append('text')
        .classed('title', true)
        .attr('transform', `translate(${width / 2}, ${margin[0] * 0.4})`)
        .style('text-anchor', 'middle')
        .style('font-size', '20px');
  //creating color scale
      this.colorScale = d3.scaleOrdinal(d3.schemeCategory10);
  //creating group for legend
      this.legend = this.svg.append("g")
        .attr("class", "legend")
        .attr("transform", `translate(${width - margin[3] - 120}, ${margin[0] + 20 + verticalOffset})`);
  //settings toolotips
      this.tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("position", "absolute")
        .style("pointer-events", "none")
        .style("opacity", 0)
        .style("background", "#2c3e50")
        .style("color", "white")
        .style("padding", "8px 12px")
        .style("border-radius", "4px");
    }
  //rendering dataset 
    render(dataset) {
      this.data = dataset;
  //generating pie data from dataset
      const pieData = this.pie(dataset),
            sum = d3.sum(dataset, d => d[1]);
  
      this.arcs = this.chart.selectAll('path.arc')
        .data(pieData, d => d.data[0])
        .join('path')
        .attr('class', 'arc')
        .attr('fill', d => this.colorScale(d.data[0]))
        .attr('d', this.arc);
  
      this.arcs.attr('transform', d => {
        if (d.data[0] && d.data[0].toLowerCase() === 'same_day') {
          let offset = 30;
          let midAngle = (d.startAngle + d.endAngle) / 2;
          let xOff = Math.sin(midAngle) * offset;
          let yOff = -Math.cos(midAngle) * offset;
          return `translate(${xOff}, ${yOff})`;
        }
        return null;
      });
  //adding labels to slices
      this.chart.selectAll('text.label')
        .data(pieData)
        .join('text')
        .attr('class', 'label')
        .attr('transform', d => `translate(${this.labelArc.centroid(d)})`)
        .attr('dy', '0.35em')
        .attr('text-anchor', d => {
          const midAngle = (d.startAngle + d.endAngle) / 2;
          return midAngle > Math.PI ? 'end' : 'start';
        })
        .attr('dx', d => {
          const midAngle = (d.startAngle + d.endAngle) / 2;
          return midAngle > Math.PI ? 10 : -10;
        })
        .text(d => {
          let percentage = d3.format('.1%')(d.data[1] / sum);
          return `${d.data[0]} - ${percentage}`;
        });
  //removing and rendering legend
      this.legend.selectAll("*").remove();
      let legendItems = this.legend.selectAll("g.legend-item")
        .data(dataset)
        .join("g")
        .attr("class", "legend-item")
        .attr("transform", (d, i) => `translate(0, ${i * 20})`);
  //adding rect to lehgend
      legendItems.append("rect")
        .attr("width", 18)
        .attr("height", 18)
        .attr("fill", d => this.colorScale(d[0]));
  //adding text labels
      legendItems.append("text")
        .attr("x", 24)
        .attr("y", 9)
        .attr("dy", "0.35em")
        .text(d => d[0]);
  
      this.updateEvents();
  
      return this;
    }
  //updating event handlers
    updateEvents() {
      this.arcs
        .on('mouseover', (e, d) => {
          d3.select(e.currentTarget)
            .transition()
            .duration(200)
            .attr("d", this.arcHover)
            .attr("fill", d => d3.color(this.colorScale(d.data[0])).brighter(0.5));
            
          this.tooltip.transition().duration(200).style("opacity", 0.9);
          let sum = d3.sum(this.data, dd => dd[1]);
          let percentage = d3.format('.1%')(d.data[1] / sum);
          this.tooltip.html(`${d.data[0]}: ${percentage}`)
            .style("left", (e.pageX + 5) + "px")
            .style("top", (e.pageY - 28) + "px");
          this.sliceHover(e, d);
        })
        .on('mousemove', (e, d) => {
          this.tooltip
            .style("left", (e.pageX + 5) + "px")
            .style("top", (e.pageY - 28) + "px");
        })
        .on('mouseout', (e, d) => {
          d3.select(e.currentTarget)
            .transition()
            .duration(200)
            .attr("d", this.arc)
            .attr("fill", d => this.colorScale(d.data[0]));
            //hiding tooltip
          this.tooltip.transition().duration(500).style("opacity", 0);
          this.sliceOut(e, d);
        })
        .on('click', (e, d) => {
          this.sliceClick(e, d);
        });
    }
  //setting title
    setTitle(text) {
      this.title.text(text);
      return this;
    }
  //seyying hover of slice handle
    setSliceHover(f = () => {}) {
      this.sliceHover = f;
      this.updateEvents();
      return this;
    }
  //mouseout handler
    setSliceOut(f = () => {}) {
      this.sliceOut = f;
      this.updateEvents();
      return this;
    }
  //setting click handler for slices
    setSliceClick(f = () => {}) {
      this.sliceClick = f;
      this.updateEvents();
      return this;
    }
  //highlighting slices
    highlightSlices(keys = []) {
      this.arcs.classed("highlighted", false);
      this.arcs
        .filter(d => keys.includes(d.data[0]))
        .classed("highlighted", true);
      return this;
    }
  }