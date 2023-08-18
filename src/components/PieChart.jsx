import ReactECharts from "echarts-for-react";

const PieChart = ({ data }) => {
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
        data: data,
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
