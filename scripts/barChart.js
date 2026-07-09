export default class BarChart {
    constructor(container, width, height, margin) {
      this.width = width;
      this.height = height;
      this.margin = margin;
      
      this.barClick = ()=>{};
      this.barHover = ()=>{};
      this.barOut = ()=>{};
      
      this.axisYFormat = d3.format('.3~s');
  
      this.svg = d3.select(container).append('svg')
        .classed('viz barchart', true)
        .attr('width', this.width)
        .attr('height', this.height);
  
      this.chart = this.svg.append('g')
        .attr('transform', `translate(${this.margin[2]}, ${this.margin[0]})`);
  
      this.bars = this.chart.selectAll('rect.bar');
  
      this.axisX = this.svg.append('g')
        .attr('transform', `translate(${this.margin[2]}, ${this.height - this.margin[1]})`);
      this.axisY = this.svg.append('g')
        .attr('transform', `translate(${this.margin[2]}, ${this.margin[0]})`);
  
      this.labelX = this.svg.append('text')
        .attr('transform', `translate(${this.width / 2}, ${this.height - 5})`)
        .style('text-anchor', 'middle')
        .attr('dy', -5);
  
      let yLabelPos = ((this.height - this.margin[0] - this.margin[1]) / 2) + this.margin[0];
      this.labelY = this.svg.append('text')
        .attr('transform', `translate(20, ${yLabelPos}) rotate(-90)`)
        .style('text-anchor', 'middle');
  
      this.title = this.svg.append('text')
        .classed('title', true)
        .attr('transform', `translate(${this.width / 2}, ${this.margin[0] * 0.6})`)
        .style('text-anchor', 'middle');
  
      this.tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("position", "absolute")
        .style("pointer-events", "none")
        .style("opacity", 0)
        .style("background", "#2c3e50")
        .style("color", "white")
        .style("padding", "8px 12px")
        .style("border-radius", "4px");
  
      this.legend = this.svg.append("g")
        .attr("class", "legend")
        .attr("transform", `translate(${this.width - this.margin[3] + 10}, 20)`);
    }
  
    updateScales(data) {
      let chartWidth = this.width - this.margin[2] - this.margin[3],
          chartHeight = this.height - this.margin[0] - this.margin[1];
  
      this.scaleX = d3.scaleLinear()
        .domain([0, d3.max(data, d => d[1])])
        .range([0, chartWidth]);
  
      this.scaleY = d3.scaleBand()
        .domain(data.map(d => d[0]))
        .range([chartHeight, 0])
        .padding(0.1);
  
      this.colorScale = d3.scaleLinear()
        .domain([d3.min(data, d => d[1]), d3.max(data, d => d[1])])
        .range(["#ccffcc", "#006400"]);
    }
  
    updateBars(data) {
      let anim = 800;
      
      this.bars = this.bars
        .data(data, d => d[0])
        .join(
          enter => enter.append('rect')
            .attr('x', 0)
            .attr('y', d => this.scaleY(d[0]))
            .attr('width', 0)
            .attr('height', this.scaleY.bandwidth()),
          update => update,
          exit => exit.transition().duration(anim)
            .attr('width', 0)
            .remove()
        )
        .classed('bar', true);
  
      this.bars.transition().duration(anim)
        .attr('x', 0)
        .attr('y', d => this.scaleY(d[0]))
        .attr('width', d => this.scaleX(d[1]))
        .attr('height', this.scaleY.bandwidth())
        .attr('fill', d => this.colorScale(d[1]));
  
      this.bars.selectAll('title')
        .data(d => [d])
        .join('title')
        .text(d => `${d[0]}: ${this.axisYFormat(d[1])}`);
  
      this.updateEvents();
    }
  
    updateAxes() {
      let axisXGen = d3.axisBottom(this.scaleX).ticks(5),
          axisYGen = d3.axisLeft(this.scaleY);
  
      this.axisX.call(axisXGen);
      this.axisY.call(axisYGen)
        .selectAll("text")
        .style("font-size","14px");
    }
  
    updateLegend(data) {
      this.legend.selectAll("*").remove();
      
      let legendItem = this.legend.selectAll("g")
        .data(data)
        .join("g")
        .attr("transform", (d, i) => `translate(0, ${i * 20})`);
  
      legendItem.append("rect")
        .attr("width", 18)
        .attr("height", 18)
        .attr("fill", d => this.colorScale(d[1]));
  
      legendItem.append("text")
        .attr("x", 24)
        .attr("y", 9)
        .attr("dy", "0.35em")
        .text(d => d[0]);
    }
  
    updateEvents() {
      this.bars
        .on('mouseover', (e, d) => {
          d3.select(e.currentTarget).classed("highlighted", true);
          this.tooltip.transition().duration(200).style("opacity", 0.9);
          this.tooltip.html(`Average Profit: ${d3.format("$,.2f")(d[1])}`)
            .style("left", (e.pageX + 5) + "px")
            .style("top", (e.pageY - 28) + "px");
          this.barHover(e, d);
        })
        .on('mousemove', (e, d) => {
          this.tooltip
            .style("left", (e.pageX + 5) + "px")
            .style("top", (e.pageY - 28) + "px");
        })
        .on('mouseout', (e, d) => {
          d3.select(e.currentTarget).classed("highlighted", false);
          this.tooltip.transition().duration(500).style("opacity", 0);
          this.barOut(e, d);
        })
        .on('click', (e, d) => {
          this.barClick(e, d);
        });
    }
  
    render(dataset) {
      this.data = dataset;
      this.updateScales(this.data);
      this.updateBars(this.data);
      this.updateAxes();
      this.updateLegend(this.data);
      return this;
    }
  
    setLabels(labelX = '', labelY = '') {
      this.labelX.text(labelX);
      this.labelY.text(labelY);
      return this;
    }
  
    setTitle(title = '') {
      this.title.text(title);
      return this;
    }
  
    setBarClick(f = () => {}) {
      this.barClick = f;
      this.updateEvents();
      return this;
    }
  
    setBarHover(f = () => {}) {
      this.barHover = f;
      this.updateEvents();
      return this;
    }
  
    setBarOut(f = () => {}) {
      this.barOut = f;
      this.updateEvents();
      return this;
    }
  
    highlightBars(keys = []) {
      this.bars.classed('highlighted', false);
      this.bars
        .filter(d => keys.includes(d[0]))
        .classed('highlighted', true);
      return this;
    }
  }