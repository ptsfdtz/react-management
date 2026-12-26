import React, { useRef, useEffect } from 'react';
import { init, use } from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

use([BarChart, LineChart, PieChart, GridComponent, TooltipComponent, CanvasRenderer]);

export default function Echarts({ style, chartData, isAxisChart = true }) {
  const container = useRef(null);
  useEffect(() => {
    const chart = init(container.current);
    const options = isAxisChart
      ? {
        tooltip: { trigger: 'axis', confine: true },
        grid: { top: 24, bottom: 32, left: 50, right: 26 },
        xAxis: { type: 'category', data: chartData.xData, axisLabel: { hideOverlap: true } },
        yAxis: { type: 'value' },
      }
      : { tooltip: { trigger: 'item', confine: true } };
    chart.setOption({ ...options, series: chartData.series });
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [chartData, isAxisChart]);
  return <div style={style} ref={container} />;
}
