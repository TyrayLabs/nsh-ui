import { barChartPage } from "../BarChart";
import { barRaceChartPage } from "../BarRaceChart";
import { boxPlotChartPage } from "../BoxPlotChart";
import { bumpChartPage } from "../BumpChart";
import { calendarChartPage } from "../CalendarChart";
import { candlestickChartPage } from "../CandlestickChart";
import { chartPage } from "../Chart";
import { chordChartPage } from "../ChordChart";
import { comboChartPage } from "../ComboChart";
import { funnelChartPage } from "../FunnelChart";
import { ganttChartPage } from "../GanttChart";
import { gaugeChartPage } from "../GaugeChart";
import { graphChartPage } from "../GraphChart";
import { heatmapChartPage } from "../HeatmapChart";
import { lineChartPage } from "../LineChart";
import { parallelChartPage } from "../ParallelChart";
import { pictorialChartPage } from "../PictorialChart";
import { radarChartPage } from "../RadarChart";
import { radialBarChartPage } from "../RadialBarChart";
import { roseChartPage } from "../RoseChart";
import { sankeyChartPage } from "../SankeyChart";
import { scatterChartPage } from "../ScatterChart";
import type { GalleryGroup } from "../section";
import { streamChartPage } from "../StreamChart";
import { sunburstChartPage } from "../SunburstChart";
import { treeChartPage } from "../TreeChart";
import { treemapChartPage } from "../TreemapChart";
import { waterfallChartPage } from "../WaterfallChart";

export const charts: GalleryGroup = {
  title: "图表",
  pages: [
    chartPage,
    barChartPage,
    lineChartPage,
    barRaceChartPage,
    bumpChartPage,
    comboChartPage,
    scatterChartPage,
    streamChartPage,
    radarChartPage,
    radialBarChartPage,
    gaugeChartPage,
    roseChartPage,
    heatmapChartPage,
    calendarChartPage,
    funnelChartPage,
    waterfallChartPage,
    candlestickChartPage,
    boxPlotChartPage,
    ganttChartPage,
    pictorialChartPage,
    treemapChartPage,
    sunburstChartPage,
    treeChartPage,
    sankeyChartPage,
    chordChartPage,
    graphChartPage,
    parallelChartPage,
  ],
};
