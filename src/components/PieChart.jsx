import ReactECharts from "echarts-for-react";
import { shortText } from "../assets/js/functions";

const PieChart = ({ data }) => {
  const newData = data.map((d) => ({
    name: shortText(d.name),
    value: d.value,
  }));

  // Configuración del gráfico
  const option = {
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c} ({d}%)",
    },
    series: [
      {
        name: "Datos",
        type: "pie",
        radius: "100%",
        data: newData,
      },
    ],
  };

  return (
    <div>
      <ReactECharts option={option} />
    </div>
  );
};

export default PieChart;
