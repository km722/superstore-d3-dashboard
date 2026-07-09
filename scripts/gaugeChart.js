//exporting class
export default class GaugeChart {
  //initialise constructor
    constructor(container, width, height, margin) {
      this.container = container;
      this.width = width;
      this.height = height;
      this.margin = margin;
      this.minValue = 0;
      this.maxValue = 100;
      this.thresholds = [30, 70];
      this.colors = ['#d9534f', '#f0ad4e', '#5cb85c'];
      this.multiplier = 1;
      this.initialized = false;
      //creating svg container for visualisation
      this.svg = d3.select(container).append("svg")
        .attr("width", width)
        .attr("height", height)
        .classed("viz gaugechart", true);
        //geting center of gauge
      this.cx = width / 2;
      this.cy = height / 2 + margin[0] * 0.5;
      //getting inner width and height
      const innerWidth = width - margin[2] - margin[3],
            innerHeight = height - margin[0] - margin[1];
      this.radius = Math.min(innerWidth, innerHeight) / 2;

      //creating groups
      this.gaugeGroup = this.svg.append("g")
        .attr("transform", `translate(${this.cx}, ${this.cy})`);
      this.backgroundGroup = this.gaugeGroup.append("g")
        .attr("class", "gauge-background");
      this.needleGroup = this.gaugeGroup.append("g")
        .attr("class", "gauge-needle");
        //adding text element
      this.valueText = this.gaugeGroup.append("text")
        .attr("class", "value-text")
        .attr("text-anchor", "middle")
        .attr("dy", "0.5em")
        .style("font-size", "24px");
        //adding title
      this.titleText = this.svg.append("text")
        .attr("class", "title")
        .attr("x", this.cx)
        .attr("y", margin[0] * 0.6)
        .attr("text-anchor", "middle")
        .style("font-size", "20px");
        //setting label text attr
      this.labelText = this.gaugeGroup.append("text")
        .attr("class", "label-text")
        .attr("text-anchor", "middle")
        .attr("dy", "2em")
        .style("font-size", "16px");
        //setting radius of arcs
      this.outerRadius = this.radius * 0.9;
      this.innerRadius = this.radius * 0.7;
      this.angleScale = d3.scaleLinear()
        .domain([this.minValue, this.maxValue])
        .range([-Math.PI / 2, Math.PI / 2]);
    }
    //setting range of gauge
    setRange(min, max) {
      this.minValue = min;
      this.maxValue = max;
      this.angleScale.domain([min, max]);
      if (this.initialized) {
        this.renderBackground();
      }
      return this;
    }
    //setting threshold of gauge
    setThresholds(thresholds) {
      this.thresholds = thresholds;
      if (this.initialized) {
        this.renderBackground();
      }
      return this;
    }
    //set color of threshold
    setColors(colors) {
      this.colors = colors;
      if (this.initialized) {
        this.renderBackground();
      }
      return this;
    }
    //
    setMultiplier(multiplier) {
      this.multiplier = multiplier;
      if (this.initialized) {
        this.renderBackground();
        this.updateNeedle(this.currentValue);
      }
      return this;
    }
    //setting title of gauge
    setTitle(title) {
      this.titleText.text(title);
      return this;
    }
    //setting label of gauge
    setLabel(label) {
      this.labelText.text(label);
      return this;
    }
    //initialise gauge
    init() {
      this.renderBackground();
      this.initialized = true;
    }//render method of arc 

    renderBackground() {
      this.backgroundGroup.selectAll("*").remove();
      //extending max val for better clarity and visualisation
      const extendedMax = this.maxValue * 1.5;
      const newThresholds = [
        this.minValue + 0.3 * (extendedMax - this.minValue),
        this.minValue + 0.7 * (extendedMax - this.minValue)
      ];
      //defining zones of gauge
      const zones = [
        { start: this.minValue, end: newThresholds[0], color: this.colors[0] },
        { start: newThresholds[0], end: newThresholds[1], color: this.colors[1] },
        { start: newThresholds[1], end: extendedMax, color: this.colors[2] }
      ];
      //render zone for arc
      zones.forEach((zone, i) => {
        const arcGen = d3.arc()
          .innerRadius(this.innerRadius)
          .outerRadius(this.outerRadius)
          .startAngle(this.angleScale(zone.start))
          .endAngle(this.angleScale(Math.min(zone.end, extendedMax)));
        this.backgroundGroup.append("path")
          .attr("d", arcGen())
          .attr("fill", zone.color)
          .attr("class", `gauge-zone zone-${i}`);
      });
      //add tick marks and labels
      const tickCount = 5;
      const tickStep = (this.maxValue - this.minValue) / (tickCount - 1);
      const tickValues = d3.range(this.minValue, this.maxValue + tickStep / 2, tickStep);
      tickValues.forEach(v => {
        const angle = this.angleScale(v);
        const x1 = Math.cos(angle) * this.innerRadius;
        const y1 = Math.sin(angle) * this.innerRadius;
        const x2 = Math.cos(angle) * (this.outerRadius + 5);
        const y2 = Math.sin(angle) * (this.outerRadius + 5);
        this.backgroundGroup.append("line")
          .attr("x1", x1)
          .attr("y1", y1)
          .attr("x2", x2)
          .attr("y2", y2)
          .attr("stroke", "#333")
          .attr("stroke-width", 1);
          //add tick labels x and y coordinate
        const lx = Math.cos(angle) * (this.outerRadius + 15);
        const ly = Math.sin(angle) * (this.outerRadius + 15);
        this.backgroundGroup.append("text")
          .attr("x", lx)
          .attr("y", ly)
          .attr("text-anchor", "middle")
          .attr("dy", "0.35em")
          .style("font-size", "10px")
          .text(d3.format(".1f")(v * this.multiplier));
      });
    }
    //method for updating needle
    updateNeedle(value) {
      this.currentValue = value;
      value = Math.max(this.minValue, Math.min(this.maxValue, value));
      const angle = this.angleScale(value);
      const needleLength = this.outerRadius - 10;
      //clear existing need;e element
      this.needleGroup.selectAll("*").remove();
      //needle line
      this.needleGroup.append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", Math.cos(angle) * needleLength)
        .attr("y2", Math.sin(angle) * needleLength)
        .attr("stroke", "#000")
        .attr("stroke-width", 2);
        //getting needle base
      this.needleGroup.append("circle")
        .attr("cx", 0)
        .attr("cy", 0)
        .attr("r", 5)
        .attr("fill", "#000");
      this.valueText.text(d3.format(".1f")(value * this.multiplier));
    }//method for updating gauge with new values
    update(value) {
      if (!this.initialized) {
        this.init();
      }
      const currentValue = this.currentValue || this.minValue;
      const targetValue = value;
      this.needleGroup.selectAll("*").remove();
      this.currentValue = targetValue;
      const angle = this.angleScale(currentValue);
      const needleLength = this.outerRadius - 10;
      this.needleGroup.append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", Math.cos(angle) * needleLength)
        .attr("y2", Math.sin(angle) * needleLength)
        .attr("stroke", "#000")
        .attr("stroke-width", 2);
      this.needleGroup.append("circle")
        .attr("cx", 0)
        .attr("cy", 0)
        .attr("r", 5)
        .attr("fill", "#000");
      this.valueText.text(d3.format(".1f")(currentValue * this.multiplier));
      d3.select(this.needleGroup.node().querySelector("line"))
        .transition()
        .duration(750)
        .attrTween("x2", () => t => Math.cos(d3.interpolate(angle, this.angleScale(targetValue))(t)) * needleLength)
        .attrTween("y2", () => t => Math.sin(d3.interpolate(angle, this.angleScale(targetValue))(t)) * needleLength)
        .on("end", () => {
          this.valueText.text(d3.format(".1f")(targetValue * this.multiplier));
        });
    }
    //render gauge with initial value
    render(value) {
      if (!this.initialized) {
        this.init();
      }
      const startValue = this.minValue;
      this.currentValue = startValue;
      const startAngle = this.angleScale(startValue);
      const needleLength = this.outerRadius - 10;
      this.needleGroup.append("line")
        .attr("x1", 0)
        .attr("y1", 0)
        .attr("x2", Math.cos(startAngle) * needleLength)
        .attr("y2", Math.sin(startAngle) * needleLength)
        .attr("stroke", "#000")
        .attr("stroke-width", 2);
      this.needleGroup.append("circle")
        .attr("cx", 0)
        .attr("cy", 0)
        .attr("r", 5)
        .attr("fill", "#000");
        //updating value text
      this.valueText.text(d3.format(".1f")(startValue * this.multiplier));
      //setting animation
      setTimeout(() => {
        d3.select(this.needleGroup.node().querySelector("line"))
          .transition()
          .duration(1500)
          .ease(d3.easeElastic)
          .attrTween("x2", () => t => Math.cos(d3.interpolate(startAngle, this.angleScale(value))(t)) * needleLength)
          .attrTween("y2", () => t => Math.sin(d3.interpolate(startAngle, this.angleScale(value))(t)) * needleLength)
          .on("end", () => {
            this.currentValue = value;
            this.valueText.text(d3.format(".1f")(value * this.multiplier));
          });
      }, 300);
      return this;
    }
  }